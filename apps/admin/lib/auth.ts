import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminApiRequest, REFRESH_COOKIE, SESSION_COOKIE } from "./api";

export type AdminUser = {
  id: string;
  email: string;
  displayName: string;
};

export async function setAdminSession(tokens: { accessToken: string; refreshToken: string; expiresIn: number; refreshExpiresIn: number }) {
  const cookieStore = await cookies();
  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
  } as const;
  cookieStore.set(SESSION_COOKIE, tokens.accessToken, { ...options, maxAge: tokens.expiresIn });
  cookieStore.set(REFRESH_COOKIE, tokens.refreshToken, { ...options, maxAge: tokens.refreshExpiresIn });
}

export async function getAdminUser(): Promise<AdminUser | null> {
  const cookieStore = await cookies();
  if (!cookieStore.has(SESSION_COOKIE)) return null;

  try {
    const response = await adminApiRequest<AdminUser>({ url: "/api/auth/me" });
    return response.data;
  } catch {
    return null;
  }
}

export async function hasAdminSession() {
  return Boolean(await getAdminUser());
}

export async function requireAdminSession() {
  const admin = await getAdminUser();
  if (!admin) redirect("/login");
  return admin;
}

export async function clearAdminSession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
  cookieStore.delete(REFRESH_COOKIE);
}
