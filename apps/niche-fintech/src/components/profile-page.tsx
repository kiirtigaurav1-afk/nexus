"use client";

import { useState } from "react";
import { Card, CardHeader, CardTitle, Button, Input } from "@nexus/ui";
import { useForm } from "react-hook-form";
import { apiFetch } from "@/lib/api";
import { useAuthStore } from "@nexus/auth";
import { CheckCircle2, ShieldCheck } from "lucide-react";

interface ProfileForm {
  firstName: string;
  lastName: string;
}

const ROLE_LABEL: Record<string, string> = {
  ADMIN: "Administrator", SUPER_ADMIN: "Super Admin", LENDER: "Lender", MANAGER: "Lender", CLIENT: "Borrower",
};

export function ProfilePage() {
  const { firstName, lastName, email, role } = useAuthStore();
  const [saving, setSaving] = useState(false);
  const [saved,  setSaved]  = useState(false);
  const [error,  setError]  = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors, isDirty } } = useForm<ProfileForm>({
    defaultValues: { firstName: firstName ?? "", lastName: lastName ?? "" },
  });

  const onSave = async (data: ProfileForm) => {
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      await apiFetch("/auth/profile", { method: "PATCH", body: data });
      // Keep the persisted session in sync so the sidebar/menu update immediately.
      useAuthStore.setState({ firstName: data.firstName, lastName: data.lastName });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err: any) {
      setError(err.message ?? "Update failed");
    } finally {
      setSaving(false);
    }
  };

  const initials = `${firstName?.[0] ?? ""}${lastName?.[0] ?? ""}`.toUpperCase() || "U";

  return (
    <div className="flex flex-col gap-6 max-w-lg">
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-fg)]">Profile</h1>
        <p className="text-sm text-[var(--color-muted)] mt-0.5">Manage your personal information</p>
      </div>

      {/* Identity card */}
      <Card>
        <div className="flex items-center gap-4">
          <div
            className="flex h-16 w-16 items-center justify-center rounded-2xl text-2xl font-black shrink-0"
            style={{ background: "color-mix(in srgb, var(--color-accent) 15%, transparent)", color: "var(--color-accent)" }}
          >
            {initials}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-lg text-[var(--color-fg)] truncate">{firstName} {lastName}</p>
            <p className="text-sm text-[var(--color-muted)] truncate">{email}</p>
            <span
              className="mt-1.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold"
              style={{ background: "color-mix(in srgb, var(--color-accent) 12%, transparent)", color: "var(--color-accent)" }}
            >
              <ShieldCheck size={11} />
              {ROLE_LABEL[role ?? ""] ?? role ?? "Member"}
            </span>
          </div>
        </div>
      </Card>

      {/* Profile form */}
      <Card>
        <CardHeader>
          <CardTitle>Personal Information</CardTitle>
        </CardHeader>
        <form onSubmit={handleSubmit(onSave)} className="flex flex-col gap-4 mt-2">
          <div className="grid grid-cols-2 gap-3">
            <Input label="First Name" error={errors.firstName?.message} {...register("firstName", { required: "Required" })} />
            <Input label="Last Name"  error={errors.lastName?.message}  {...register("lastName",  { required: "Required" })} />
          </div>
          <Input label="Email" type="email" value={email ?? ""} disabled className="opacity-50 cursor-not-allowed" />
          <p className="text-[11px] text-[var(--color-muted)] -mt-2">Email cannot be changed. Contact support if you need to update it.</p>

          {error && (
            <p className="text-sm text-red-400 rounded-lg bg-red-400/10 border border-red-400/20 px-3 py-2">{error}</p>
          )}

          <div className="flex items-center gap-3 pt-1">
            <Button type="submit" loading={saving} disabled={!isDirty}>Save Changes</Button>
            {saved && (
              <span className="flex items-center gap-1 text-sm font-medium" style={{ color: "#34d399" }}>
                <CheckCircle2 size={15} /> Saved
              </span>
            )}
          </div>
        </form>
      </Card>
    </div>
  );
}