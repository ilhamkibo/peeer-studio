import axios, {
  type AxiosInstance,
  type AxiosRequestConfig,
} from "axios";

export type { AxiosRequestConfig } from "axios";

export type ApiResponse<T> = {
  status: number;
  message: string;
  data: T;
};

export type ApiErrorResponse = ApiResponse<null>;

export type ApiClientOptions = {
  baseURL: string;
  accessToken?: string;
};

export function createApiClient({ baseURL, accessToken }: ApiClientOptions) {
  return axios.create({
    baseURL,
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
  });
}

export async function requestApi<T>(
  client: AxiosInstance,
  config: AxiosRequestConfig,
) {
  const response = await client.request<ApiResponse<T>>(config);
  return response.data;
}

export function getApiErrorMessage(error: unknown, fallback: string) {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) return fallback;
  return error.response?.data?.message || fallback;
}
