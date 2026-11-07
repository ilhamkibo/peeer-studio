import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminApiRequest, SESSION_COOKIE } from "./api";

export type AdminUser = {
  id: string;
  email: string;
  displayName: string;
};

export async function setAdminSession(accessToken: string, expiresIn: number) {
  (await cookies()).set(SESSION_COOKIE, accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: expiresIn,
  });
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
  (await cookies()).delete(SESSION_COOKIE);
}
