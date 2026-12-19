import "server-only";

import {
  createApiClient,
  getApiErrorMessage,
  requestApi,
  type ApiResponse,
  type AxiosRequestConfig,
} from "@peeer/shared";
import { cookies } from "next/headers";

export const SESSION_COOKIE = "peeer_admin_token";
export const REFRESH_COOKIE = "peeer_admin_refresh";

type SessionTokens = {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  refreshExpiresIn: number;
};

export async function adminApiRequest<T>(
  config: AxiosRequestConfig,
  authenticated = true,
): Promise<ApiResponse<T>> {
  const accessToken = authenticated
    ? (await cookies()).get(SESSION_COOKIE)?.value
    : undefined;
  const client = createApiClient({
    baseURL: process.env.API_URL ?? "http://localhost:3001",
    accessToken,
  });
  try {
    return await requestApi<T>(client, config);
  } catch (error) {
    const status = typeof error === "object" && error && "response" in error
      ? (error.response as { status?: number } | undefined)?.status
      : undefined;
    const refreshToken = authenticated
      ? (await cookies()).get(REFRESH_COOKIE)?.value
      : undefined;
    if (status !== 401 || !refreshToken || config.url === "/api/auth/refresh") throw error;

    const refreshClient = createApiClient({ baseURL: process.env.API_URL ?? "http://localhost:3001" });
    const refreshed = await requestApi<SessionTokens>(refreshClient, {
      url: "/api/auth/refresh",
      method: "POST",
      data: { refreshToken },
    });
    const cookieStore = await cookies();
    const options = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict" as const, path: "/" };
    cookieStore.set(SESSION_COOKIE, refreshed.data.accessToken, { ...options, maxAge: refreshed.data.expiresIn });
    cookieStore.set(REFRESH_COOKIE, refreshed.data.refreshToken, { ...options, maxAge: refreshed.data.refreshExpiresIn });
    const retryClient = createApiClient({
      baseURL: process.env.API_URL ?? "http://localhost:3001",
      accessToken: refreshed.data.accessToken,
    });
    return requestApi<T>(retryClient, config);
  }
}

export { getApiErrorMessage };
