"use client";

import { useState } from "react";
import { Card, CardHeader, CardTitle, Button, Input } from "@nexus/ui";
import { useForm } from "react-hook-form";
import { apiFetch } from "@/lib/api";
import { useAuthStore } from "@nexus/auth";

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full transition-colors"
      style={{ background: checked ? "var(--color-accent)" : "var(--color-border)" }}
    >
      <span
        className="inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform m-0.5"
        style={{ transform: checked ? "translateX(16px)" : "translateX(0)" }}
      />
    </button>
  );
}

interface ProfileForm {
  firstName: string;
  lastName: string;
}

export default function LenderSettingsPage() {
  const { firstName, lastName, email, userId } = useAuthStore();
  const [saving, setSaving] = useState(false);
  const [saved,  setSaved]  = useState(false);
  const [error,  setError]  = useState<string | null>(null);
  const [notifs, setNotifs] = useState({
    repaymentReceived: true,
    latePayment:       true,
    newApplication:    true,
    weeklyReport:      true,
    marketing:         false,
  });

  const { register, handleSubmit, formState: { errors } } = useForm<ProfileForm>({
    defaultValues: { firstName: firstName ?? "", lastName: lastName ?? "" },
  });

  const onSave = async (data: ProfileForm) => {
    if (!userId) return;
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      await apiFetch(`/users/${userId}`, { method: "PATCH", body: data });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err: any) {
      setError(err.message ?? "Update failed");
    } finally {
      setSaving(false);
    }
  };

  const toggleNotif = (key: keyof typeof notifs) =>
    setNotifs(prev => ({ ...prev, [key]: !prev[key] }));

  return (
    <div className="flex flex-col gap-6 max-w-lg">
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-fg)]">Account Settings</h1>
        <p className="text-sm text-[var(--color-muted)] mt-0.5">Manage your lender profile and preferences</p>
      </div>

      {/* Avatar card */}
      <Card>
        <div className="flex items-center gap-4">
          <div
            className="flex h-14 w-14 items-center justify-center rounded-full text-xl font-black shrink-0"
            style={{
              background: "color-mix(in srgb, var(--color-accent) 15%, transparent)",
              color: "var(--color-accent)",
            }}
          >
            {firstName?.[0]?.toUpperCase()}{lastName?.[0]?.toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-[var(--color-fg)]">{firstName} {lastName}</p>
            <p className="text-sm text-[var(--color-muted)]">{email}</p>
            <span
              className="mt-1 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold"
              style={{
                background: "color-mix(in srgb, var(--color-accent) 14%, transparent)",
                color: "var(--color-accent)",
              }}
            >
              Lender
            </span>
          </div>
        </div>
      </Card>

      {/* Profile form */}
      <Card>
        <CardHeader>
          <CardTitle>Profile Information</CardTitle>
        </CardHeader>
        <form onSubmit={handleSubmit(onSave)} className="flex flex-col gap-4 mt-2">
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="First Name"
              error={errors.firstName?.message}
              {...register("firstName", { required: "Required" })}
            />
            <Input
              label="Last Name"
              error={errors.lastName?.message}
              {...register("lastName", { required: "Required" })}
            />
          </div>
          <Input
            label="Email"
            type="email"
            value={email ?? ""}
            disabled
            className="opacity-50 cursor-not-allowed"
          />
          {error && (
            <p className="text-sm text-red-400 rounded-lg bg-red-400/10 border border-red-400/20 px-3 py-2">
              {error}
            </p>
          )}
          <div className="flex items-center gap-3 pt-1">
            <Button type="submit" loading={saving}>Save Changes</Button>
            {saved && (
              <span className="text-sm font-medium" style={{ color: "var(--color-accent)" }}>✓ Saved</span>
            )}
          </div>
        </form>
      </Card>

      {/* Notification preferences */}
      <Card>
        <CardHeader>
          <CardTitle>Notification Preferences</CardTitle>
          <p className="text-xs text-[var(--color-muted)] mt-0.5">Choose which events trigger email notifications</p>
        </CardHeader>
        <div className="flex flex-col divide-y divide-[color-mix(in_srgb,var(--color-border)_45%,transparent)] mt-3">
          {([
            { key: "repaymentReceived" as const, label: "Repayment received",    desc: "When a borrower makes a payment"          },
            { key: "latePayment"       as const, label: "Late payment alert",     desc: "When a repayment is overdue"              },
            { key: "newApplication"    as const, label: "New loan opportunity",   desc: "When a new borrower application is ready" },
            { key: "weeklyReport"      as const, label: "Weekly portfolio report",desc: "Portfolio summary every Monday morning"   },
            { key: "marketing"         as const, label: "Product updates",        desc: "New features and announcements"           },
          ]).map(item => (
            <div key={item.key} className="flex items-center justify-between py-3 gap-4">
              <div>
                <p className="text-sm font-medium text-[var(--color-fg)]">{item.label}</p>
                <p className="text-xs text-[var(--color-muted)]">{item.desc}</p>
              </div>
              <Toggle checked={notifs[item.key]} onChange={() => toggleNotif(item.key)} />
            </div>
          ))}
        </div>
      </Card>

      {/* Security */}
      <Card>
        <CardHeader>
          <CardTitle>Security</CardTitle>
        </CardHeader>
        <div className="flex flex-col gap-3 mt-2">
          {[
            { label: "Password",                  sub: "Last changed 30 days ago",       action: "Change" },
            { label: "Two-factor authentication", sub: "Add an extra layer of security", action: "Enable" },
          ].map(item => (
            <div
              key={item.label}
              className="flex items-center justify-between rounded-xl border p-4"
              style={{ borderColor: "color-mix(in srgb, var(--color-border) 55%, transparent)", background: "var(--color-bg)" }}
            >
              <div>
                <p className="text-sm font-medium text-[var(--color-fg)]">{item.label}</p>
                <p className="text-xs text-[var(--color-muted)]">{item.sub}</p>
              </div>
              <Button size="sm" variant="ghost">{item.action}</Button>
            </div>
          ))}
          <div
            className="flex items-start gap-3 rounded-xl border p-4"
            style={{ borderColor: "color-mix(in srgb, var(--color-border) 55%, transparent)", background: "var(--color-bg)" }}
          >
            <div className="flex-1">
              <p className="text-sm font-medium text-[var(--color-fg)]">Active sessions</p>
              <p className="text-xs text-[var(--color-muted)] mt-0.5">Chrome · macOS · San Francisco, CA</p>
              <p className="text-[10px] text-[var(--color-muted)] mt-0.5">Current session</p>
            </div>
            <span
              className="rounded-full px-2 py-0.5 text-xs font-semibold"
              style={{ background: "color-mix(in srgb, #34d399 14%, transparent)", color: "#34d399" }}
            >
              Active
            </span>
          </div>
        </div>
      </Card>

      {/* Danger zone */}
      <Card>
        <CardHeader>
          <CardTitle>Danger Zone</CardTitle>
        </CardHeader>
        <div
          className="flex items-center justify-between rounded-xl border p-4 mt-2"
          style={{ borderColor: "rgba(239,68,68,0.3)", background: "rgba(239,68,68,0.05)" }}
        >
          <div>
            <p className="text-sm font-medium" style={{ color: "#ef4444" }}>Delete account</p>
            <p className="text-xs text-[var(--color-muted)]">Permanently removes all data. Cannot be undone.</p>
          </div>
          <button
            className="rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors"
            style={{ border: "1px solid rgba(239,68,68,0.4)", background: "rgba(239,68,68,0.08)", color: "#ef4444" }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "rgba(239,68,68,0.15)"; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "rgba(239,68,68,0.08)"; }}
          >
            Delete
          </button>
        </div>
      </Card>
    </div>
  );
}