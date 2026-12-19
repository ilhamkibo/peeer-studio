import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

const SESSION_COOKIE = "peeer_admin_token";
const REFRESH_COOKIE = "peeer_admin_refresh";
type SessionTokens = { accessToken: string; refreshToken: string; expiresIn: number; refreshExpiresIn: number };

function expiresSoon(token: string | undefined) {
  if (!token) return true;
  try {
    const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString()) as { exp?: number };
    return !payload.exp || payload.exp <= Math.floor(Date.now() / 1000) + 30;
  } catch { return true; }
}

export async function proxy(request: NextRequest) {
  let accessToken = request.cookies.get(SESSION_COOKIE)?.value;
  let rotated: SessionTokens | null = null;
  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;

  if (expiresSoon(accessToken) && refreshToken) {
    try {
      const response = await fetch(`${process.env.API_URL ?? "http://localhost:3001"}/api/auth/refresh`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ refreshToken }),
        cache: "no-store",
      });
      if (response.ok) {
        const body = await response.json() as { data: SessionTokens };
        rotated = body.data;
        accessToken = rotated?.accessToken;
      }
    } catch { /* Redirect below when no valid access token remains. */ }
  }

  if (!accessToken || expiresSoon(accessToken)) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  const headers = new Headers(request.headers);
  const currentCookies = request.headers.get("cookie") ?? "";
  headers.set("cookie", new RegExp(`(?:^|; )${SESSION_COOKIE}=`).test(currentCookies)
    ? currentCookies.replace(new RegExp(`${SESSION_COOKIE}=[^;]*`), `${SESSION_COOKIE}=${accessToken}`)
    : `${currentCookies}${currentCookies ? "; " : ""}${SESSION_COOKIE}=${accessToken}`);
  const response = NextResponse.next({ request: { headers } });
  if (rotated) {
    const options = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict" as const, path: "/" };
    response.cookies.set(SESSION_COOKIE, rotated.accessToken, { ...options, maxAge: rotated.expiresIn });
    response.cookies.set(REFRESH_COOKIE, rotated.refreshToken, { ...options, maxAge: rotated.refreshExpiresIn });
  }
  return response;
}

export const config = { matcher: ["/dashboard/:path*"] };
