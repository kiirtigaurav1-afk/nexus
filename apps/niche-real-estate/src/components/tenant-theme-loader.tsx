"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "@nexus/ui";
import { useAuthStore } from "@nexus/auth";
import { apiFetch } from "@/lib/api";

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
      .catch(() => {});
  }, [tenantId, loadTheme]);

  return null;
}
