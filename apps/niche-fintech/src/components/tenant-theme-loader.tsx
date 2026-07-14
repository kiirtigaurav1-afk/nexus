"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "@nexus/ui";
import { useAuthStore } from "@nexus/auth";
import { apiFetch } from "@/lib/api";

/**
 * Fetches the saved tenant theme from the backend once on portal mount
 * and applies it via ThemeProvider.loadTheme so it also persists to localStorage.
 */
export function TenantThemeLoader() {
  const { loadTheme } = useTheme();
  const tenantId = useAuthStore((s) => s.tenantId);
  const ran = useRef(false);

  useEffect(() => {
    if (!tenantId || ran.current) return;
    ran.current = true;

    apiFetch<{ data: { themeJson?: Record<string, string> } }>(`/tenants/${tenantId}`)
      .then(({ data }) => {
        if (data?.themeJson && Object.keys(data.themeJson).length > 0) {
          loadTheme(data.themeJson as any);
        }
      })
      .catch(() => {
        // Not critical — local localStorage overrides remain active
      });
  }, [tenantId, loadTheme]);

  return null;
}