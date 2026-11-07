import "server-only";

import {
  createApiClient,
  getApiErrorMessage,
  requestApi,
  type ApiResponse,
  type AxiosRequestConfig,
} from "@peeer/api-client";
import { cookies } from "next/headers";

export const SESSION_COOKIE = "peeer_admin_token";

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
  return requestApi<T>(client, config);
}

export { getApiErrorMessage };
