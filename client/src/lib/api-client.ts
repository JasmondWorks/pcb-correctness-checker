import axios, {
  type AxiosRequestConfig,
  type AxiosInstance,
} from "axios";
import type { z } from "zod";
import { API_BASE_URL } from "./constants";
import { validate } from "@/types/api";

/**
 * The shared Axios instance. `withCredentials` is required for the httpOnly
 * refresh cookie (see `jasmond-auth`); auth interceptors land with real auth.
 */
export const axiosInstance: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

async function request<T>(
  schema: z.ZodType<T>,
  config: AxiosRequestConfig,
): Promise<T> {
  const response = await axiosInstance.request(config);
  return validate(schema, response.data, `${config.method} ${config.url}`);
}

export const api = {
  get: <T>(url: string, schema: z.ZodType<T>, config?: AxiosRequestConfig) =>
    request(schema, { ...config, method: "GET", url }),
  post: <T>(
    url: string,
    data: unknown,
    schema: z.ZodType<T>,
    config?: AxiosRequestConfig,
  ) => request(schema, { ...config, method: "POST", url, data }),
  put: <T>(
    url: string,
    data: unknown,
    schema: z.ZodType<T>,
    config?: AxiosRequestConfig,
  ) => request(schema, { ...config, method: "PUT", url, data }),
  patch: <T>(
    url: string,
    data: unknown,
    schema: z.ZodType<T>,
    config?: AxiosRequestConfig,
  ) => request(schema, { ...config, method: "PATCH", url, data }),
  delete: <T>(url: string, schema: z.ZodType<T>, config?: AxiosRequestConfig) =>
    request(schema, { ...config, method: "DELETE", url }),
};
