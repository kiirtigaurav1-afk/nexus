"use client";

import { Card, CardHeader, CardTitle } from "@nexus/ui";
import { useAuthStore } from "@nexus/auth";

export default function BrokerSettingsPage() {
  const { tenantId, nicheId } = useAuthStore();
  return (
    <div className="flex flex-col gap-6 max-w-lg">
      <div><h1 className="text-2xl font-bold text-[var(--color-fg)]">Settings</h1><p className="text-sm text-[var(--color-muted)] mt-0.5">Your account preferences</p></div>
      <Card>
        <CardHeader><CardTitle>Account Info</CardTitle></CardHeader>
        <div className="flex flex-col gap-3 mt-2">
          {[["Tenant ID", tenantId ?? "—"], ["Niche", nicheId ?? "real-estate"]].map(([k, v]) => (
            <div key={k} className="flex items-center justify-between py-2 border-b border-[var(--color-border)] last:border-0">
              <span className="text-sm text-[var(--color-muted)]">{k}</span>
              <span className="text-sm font-mono text-[var(--color-fg)]">{v}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
