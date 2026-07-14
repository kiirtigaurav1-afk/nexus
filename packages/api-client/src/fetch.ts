import type { ApiError } from "@nexus/types";

export interface ApiFetchOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  token?: string | null;
  signal?: AbortSignal;
  /** Explicit base URL — callers should pass process.env.NEXT_PUBLIC_API_URL so webpack inlines it */
  baseUrl?: string;
  /** Called when the server responds with 401 — use to trigger logout / redirect */
  onUnauthorized?: () => void;
}

export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {}
): Promise<T> {
  const { method = "GET", body, token, signal, onUnauthorized, baseUrl } = options;

  // baseUrl must be passed by the caller (so Next.js webpack can inline the env var).
  // Fall back to localhost:4000 only as last resort.
  const apiBase = baseUrl
    ?? (typeof window !== "undefined" ? (window as any).__NEXUS_API_URL__ : undefined)
    ?? "http://localhost:4000";

  const url = `${apiBase}/api${path}`;

  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(url, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal,
  });

  let json: unknown;
  try {
    json = await res.json();
  } catch {
    throw new Error(`${res.status} ${res.statusText}`);
  }

  if (!res.ok) {
    if (res.status === 401 && onUnauthorized) onUnauthorized();
    const err = json as ApiError;
    throw new Error(err?.message ?? `Request failed: ${res.status}`);
  }

  return json as T;
}