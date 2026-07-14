import { apiFetch as baseFetch, ApiFetchOptions } from "@nexus/api-client";
import { useAuthStore } from "@nexus/auth";

export function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const token = useAuthStore.getState().accessToken;
  return baseFetch<T>(path, { ...options, token });
}