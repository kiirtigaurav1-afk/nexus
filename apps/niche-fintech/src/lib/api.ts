import { apiFetch as baseFetch, ApiFetchOptions } from "@nexus/api-client";
import { useAuthStore } from "@nexus/auth";

// process.env.NEXT_PUBLIC_API_URL is statically inlined by Next.js webpack at build time.
// Writing it as a literal here (not via dynamic access) ensures webpack replaces it.
const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4100";

function handleUnauthorized() {
  useAuthStore.getState().clearSession();
  if (typeof window !== "undefined") {
    window.location.href = "/login";
  }
}

export function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const token = useAuthStore.getState().accessToken;
  return baseFetch<T>(path, {
    ...options,
    token,
    baseUrl: BASE_URL,
    onUnauthorized: handleUnauthorized,
  });
}