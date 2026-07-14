"use client";

import { useState } from "react";
import { Card, CardHeader, CardTitle, Button, Input } from "@nexus/ui";
import { useForm } from "react-hook-form";
import { apiFetch } from "@/lib/api";
import { useAuthStore } from "@nexus/auth";
import { CheckCircle2, ShieldCheck } from "lucide-react";

function Toggle({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <button role="switch" aria-checked={checked} onClick={onChange}
      className="relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full transition-colors"
      style={{ background: checked ? "var(--color-accent)" : "color-mix(in srgb, var(--color-border) 80%, transparent)" }}>
      <span className="inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform m-0.5"
        style={{ transform: checked ? "translateX(16px)" : "translateX(0)" }} />
    </button>
  );
}

interface ProfileForm { firstName: string; lastName: string }

export default function PatientSettingsPage() {
  const { firstName, lastName, email, userId } = useAuthStore();
  const [saving, setSaving] = useState(false);
  const [saved,  setSaved]  = useState(false);
  const [error,  setError]  = useState<string | null>(null);
  const [notifs, setNotifs] = useState({ appointmentReminder: true, labResults: true, prescriptionRefill: true, weeklyReport: false, marketing: false });

  const { register, handleSubmit, formState: { errors } } = useForm<ProfileForm>({
    defaultValues: { firstName: firstName ?? "", lastName: lastName ?? "" },
  });

  const onSave = async (data: ProfileForm) => {
    if (!userId) return;
    setSaving(true); setError(null); setSaved(false);
    try {
      await apiFetch(`/users/${userId}`, { method: "PATCH", body: data });
      useAuthStore.setState({ firstName: data.firstName, lastName: data.lastName });
      setSaved(true); setTimeout(() => setSaved(false), 3000);
    } catch (err: any) { setError(err.message ?? "Update failed"); }
    finally { setSaving(false); }
  };

  return (
    <div className="flex flex-col gap-6 max-w-lg">
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-fg)]">Account Settings</h1>
        <p className="text-sm text-[var(--color-muted)] mt-0.5">Manage your profile and preferences</p>
      </div>

      <Card>
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full text-xl font-black shrink-0"
            style={{ background: "color-mix(in srgb, var(--color-accent) 15%, transparent)", color: "var(--color-accent)" }}>
            {firstName?.[0]?.toUpperCase()}{lastName?.[0]?.toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-[var(--color-fg)]">{firstName} {lastName}</p>
            <p className="text-sm text-[var(--color-muted)]">{email}</p>
            <span className="mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold"
              style={{ background: "color-mix(in srgb, var(--color-accent) 12%, transparent)", color: "var(--color-accent)" }}>
              <ShieldCheck size={11} /> Patient
            </span>
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader><CardTitle>Profile Information</CardTitle></CardHeader>
        <form onSubmit={handleSubmit(onSave)} className="flex flex-col gap-4 mt-2">
          <div className="grid grid-cols-2 gap-3">
            <Input label="First Name" error={errors.firstName?.message} {...register("firstName", { required: "Required" })} />
            <Input label="Last Name"  error={errors.lastName?.message}  {...register("lastName",  { required: "Required" })} />
          </div>
          <Input label="Email" type="email" value={email ?? ""} disabled className="opacity-50 cursor-not-allowed" />
          {error && <p className="text-sm text-red-400 rounded-lg bg-red-400/10 border border-red-400/20 px-3 py-2">{error}</p>}
          <div className="flex items-center gap-3 pt-1">
            <Button type="submit" loading={saving}>Save Changes</Button>
            {saved && <span className="flex items-center gap-1 text-sm font-medium" style={{ color: "#34d399" }}><CheckCircle2 size={15} /> Saved</span>}
          </div>
        </form>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
          <p className="text-xs text-[var(--color-muted)] mt-0.5">Manage your health notification preferences</p>
        </CardHeader>
        <div className="flex flex-col divide-y divide-[color-mix(in_srgb,var(--color-border)_45%,transparent)] mt-3">
          {([
            { key: "appointmentReminder" as const, label: "Appointment reminders", desc: "24h and 1h before your appointment" },
            { key: "labResults"          as const, label: "Lab results",            desc: "When your lab results are available" },
            { key: "prescriptionRefill"  as const, label: "Prescription refills",   desc: "When a refill is needed" },
            { key: "weeklyReport"        as const, label: "Weekly health summary",  desc: "Your health overview every Monday" },
            { key: "marketing"           as const, label: "Health tips & updates",  desc: "Wellness content and new features" },
          ]).map(item => (
            <div key={item.key} className="flex items-center justify-between py-3 gap-4">
              <div>
                <p className="text-sm font-medium text-[var(--color-fg)]">{item.label}</p>
                <p className="text-xs text-[var(--color-muted)]">{item.desc}</p>
              </div>
              <Toggle checked={notifs[item.key]} onChange={() => setNotifs(p => ({ ...p, [item.key]: !p[item.key] }))} />
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <CardHeader><CardTitle>Security</CardTitle></CardHeader>
        <div className="flex flex-col gap-3 mt-2">
          {[
            { label: "Password",                  sub: "Last changed 30 days ago",       action: "Change" },
            { label: "Two-factor authentication", sub: "Add an extra layer of security", action: "Enable" },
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
