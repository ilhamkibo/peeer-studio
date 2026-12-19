"use server";

import { redirect } from "next/navigation";
import { clearAdminSession, requireAdminSession } from "@/lib/auth";
import { adminApiRequest, REFRESH_COOKIE } from "@/lib/api";
import { cookies } from "next/headers";

export async function logoutAction() {
  await requireAdminSession();
  const refreshToken = (await cookies()).get(REFRESH_COOKIE)?.value;
  if (refreshToken) {
    try {
      await adminApiRequest({ url: "/api/auth/logout", method: "POST", data: { refreshToken } }, false);
    } catch {
      // Local cookies are still cleared if the API is temporarily unavailable.
    }
  }
  await clearAdminSession();
  redirect("/login");
}
