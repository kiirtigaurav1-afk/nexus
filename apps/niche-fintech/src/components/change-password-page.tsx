"use client";

import { useState } from "react";
import { Card, CardHeader, CardTitle, Button, Input } from "@nexus/ui";
import { useForm } from "react-hook-form";
import { apiFetch } from "@/lib/api";
import { CheckCircle2, Eye, EyeOff } from "lucide-react";

interface PwForm {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export function ChangePasswordPage() {
  const [saving, setSaving] = useState(false);
  const [saved,  setSaved]  = useState(false);
  const [error,  setError]  = useState<string | null>(null);
  const [show,   setShow]   = useState(false);

  const { register, handleSubmit, watch, reset, formState: { errors } } = useForm<PwForm>();
  const newPassword = watch("newPassword");

  const onSave = async (data: PwForm) => {
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      await apiFetch("/auth/change-password", {
        method: "POST",
        body: { currentPassword: data.currentPassword, newPassword: data.newPassword },
      });
      setSaved(true);
      reset({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setTimeout(() => setSaved(false), 4000);
    } catch (err: any) {
      setError(err.message ?? "Could not change password");
    } finally {
      setSaving(false);
    }
  };

  const eyeBtn = (
    <button
      type="button"
      onClick={() => setShow(v => !v)}
      className="p-0.5 rounded transition-colors"
      style={{ color: "var(--color-muted)" }}
      tabIndex={-1}
    >
      {show ? <EyeOff size={15} /> : <Eye size={15} />}
    </button>
  );

  return (
    <div className="flex flex-col gap-6 max-w-lg">
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-fg)]">Change Password</h1>
        <p className="text-sm text-[var(--color-muted)] mt-0.5">Update the password used to sign in</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Password</CardTitle>
        </CardHeader>
        <form onSubmit={handleSubmit(onSave)} className="flex flex-col gap-4 mt-2">
          <Input
            label="Current Password"
            type={show ? "text" : "password"}
            autoComplete="current-password"
            error={errors.currentPassword?.message}
            rightIcon={eyeBtn}
            {...register("currentPassword", { required: "Enter your current password" })}
          />
          <Input
            label="New Password"
            type={show ? "text" : "password"}
            autoComplete="new-password"
            hint="At least 8 characters"
            error={errors.newPassword?.message}
            {...register("newPassword", {
              required: "Enter a new password",
              minLength: { value: 8, message: "Must be at least 8 characters" },
            })}
          />
          <Input
            label="Confirm New Password"
            type={show ? "text" : "password"}
            autoComplete="new-password"
            error={errors.confirmPassword?.message}
            {...register("confirmPassword", {
              required: "Re-enter the new password",
              validate: (v) => v === newPassword || "Passwords do not match",
            })}
          />

          {error && (
            <p className="text-sm text-red-400 rounded-lg bg-red-400/10 border border-red-400/20 px-3 py-2">{error}</p>
          )}

          <div className="flex items-center gap-3 pt-1">
            <Button type="submit" loading={saving}>Update Password</Button>
            {saved && (
              <span className="flex items-center gap-1 text-sm font-medium" style={{ color: "#34d399" }}>
                <CheckCircle2 size={15} /> Password updated
              </span>
            )}
          </div>
        </form>
      </Card>
    </div>
  );
}