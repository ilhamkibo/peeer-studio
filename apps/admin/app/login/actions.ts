"use server";

import { redirect } from "next/navigation";
import { adminApiRequest, getApiErrorMessage } from "@/lib/api";
import { setAdminSession } from "@/lib/auth";

export type LoginState = { error?: string };

export async function loginAction(
  _previousState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return { error: "Enter a valid email address." };
  }

  if (password.length < 8) {
    return { error: "Password must contain at least 8 characters." };
  }

  try {
    const response = await adminApiRequest<{ accessToken: string; refreshToken: string; expiresIn: number; refreshExpiresIn: number }>({
      url: "/api/auth/login",
      method: "POST",
      data: { email, password },
    }, false);
    await setAdminSession(response.data);
  } catch (error) {
    return { error: getApiErrorMessage(error, "API is unavailable or login failed.") };
  }

  redirect("/dashboard");
}
