"use client";

import { Card, CardHeader, CardTitle, Button } from "@nexus/ui";

const PLANS = [
  { name: "Starter",      price: "$99/mo",  practitioners: 3,   patients: "500",   features: ["Scheduling", "Patient records", "Basic billing"] },
  { name: "Professional", price: "$299/mo", practitioners: 10,  patients: "2,000", features: ["All Starter", "Advanced analytics", "Priority support"] },
  { name: "Enterprise",   price: "$799/mo", practitioners: null, patients: "Unlimited", features: ["All Professional", "Custom integrations", "Dedicated CSM"] },
];

export default function AdminSettingsPage() {
  return (
    <div className="flex flex-col gap-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-fg)]">Platform Settings</h1>
        <p className="text-sm text-[var(--color-muted)] mt-0.5">Configure platform-wide settings and subscriptions</p>
      </div>

      <Card>
        <CardHeader><CardTitle>Subscription Plans</CardTitle></CardHeader>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3">
          {PLANS.map((plan, i) => (
            <div key={plan.name} className="rounded-xl border p-4 flex flex-col gap-3"
              style={{ borderColor: i===1 ? "var(--color-accent)" : "color-mix(in srgb, var(--color-border) 55%, transparent)", background: i===1 ? "color-mix(in srgb, var(--color-accent) 5%, transparent)" : "var(--color-bg)" }}>
              {i===1 && <span className="text-[10px] font-semibold uppercase tracking-widest" style={{ color: "var(--color-accent)" }}>Most Popular</span>}
              <div>
                <p className="text-base font-bold text-[var(--color-fg)]">{plan.name}</p>
                <p className="text-xl font-black tabular-nums mt-0.5" style={{ color: "var(--color-accent)" }}>{plan.price}</p>
              </div>
              <div className="text-xs text-[var(--color-muted)]">
                <p>Up to {plan.practitioners ? `${plan.practitioners} practitioners` : "unlimited practitioners"}</p>
                <p>{plan.patients} patients</p>
              </div>
              <ul className="flex flex-col gap-1 mt-1">
                {plan.features.map(f => (
                  <li key={f} className="flex items-center gap-1.5 text-[11px]" style={{ color: "var(--color-fg)" }}>
                    <span className="h-1 w-1 rounded-full" style={{ background: "var(--color-accent)", flexShrink: 0 }} />{f}
                  </li>
                ))}
              </ul>
              <Button size="sm" variant={i===1?"primary":"ghost"} className="mt-auto">Manage</Button>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <CardHeader><CardTitle>System</CardTitle></CardHeader>
        <div className="flex flex-col gap-2.5 mt-3">
          {[
            { label: "Maintenance mode",     sub: "Temporarily disable all clinic access", action: "Enable"   },
            { label: "Email provider",        sub: "SendGrid · API key configured",         action: "Configure"},
            { label: "HIPAA audit log",       sub: "Full access audit trail enabled",        action: "View Logs"},
            { label: "Data retention policy", sub: "7 years · HIPAA minimum requirement",   action: "Configure"},
          ].map(item => (
            <div key={item.label} className="flex items-center justify-between rounded-xl border p-4"
              style={{ borderColor: "color-mix(in srgb, var(--color-border) 55%, transparent)", background: "var(--color-bg)" }}>
              <div>
                <p className="text-sm font-medium text-[var(--color-fg)]">{item.label}</p>
                <p className="text-xs text-[var(--color-muted)]">{item.sub}</p>
              </div>
              <Button size="sm" variant="ghost">{item.action}</Button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
