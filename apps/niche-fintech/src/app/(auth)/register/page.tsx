"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { Alert } from "@nexus/ui";
import { apiFetch } from "@/lib/api";
import { useAuthStore } from "@nexus/auth";
import type { AuthResponse } from "@nexus/types";
import { ArrowRight, Eye, EyeOff, ShieldCheck, UserPlus } from "lucide-react";

interface RegisterForm {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

function Spinner({ size = 14 }: { size?: number }) {
  return (
    <span
      className="rounded-full border-2 animate-spin shrink-0 inline-block"
      style={{ width: size, height: size, borderColor: "currentColor currentColor currentColor transparent" }}
    />
  );
}

export default function RegisterPage() {
  const router     = useRouter();
  const setSession = useAuthStore((s) => s.setSession);

  const [error,  setError]  = useState<string | null>(null);
  const [showPw, setShowPw] = useState(false);

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<RegisterForm>();
  const passwordVal = watch("password");

  const onSubmit = async (d: RegisterForm) => {
    setError(null);
    try {
      const { data } = await apiFetch<{ data: AuthResponse }>("/auth/register", {
        method: "POST",
        body: { email: d.email, password: d.password, firstName: d.firstName, lastName: d.lastName },
      });
      setSession({
        userId:       data.user.id,
        email:        data.user.email,
        firstName:    data.user.firstName,
        lastName:     data.user.lastName,
        role:         data.user.role,
        tenantId:     data.user.tenantId,
        nicheId:      data.user.nicheId,
        accessToken:  data.accessToken,
        refreshToken: data.refreshToken,
      });
      router.push("/client/dashboard");
    } catch (err: any) {
      setError(err.message ?? "Registration failed");
    }
  };

  // ─── Input shared styles ─────────────────────────────────────────────────────
  const inputCls = "h-11 w-full rounded-xl border px-4 text-sm outline-none transition-all";
  const inputStyle = (hasErr: boolean): React.CSSProperties => ({
    borderColor: hasErr ? "#f87171" : "var(--color-border)",
    background:  "var(--color-surface)",
    color:       "var(--color-fg)",
  });
  const focusHandlers = (hasErr: boolean) => ({
    onFocus: (e: React.FocusEvent<HTMLInputElement>) => {
      if (!hasErr) e.target.style.borderColor = "var(--color-accent)";
    },
    onBlur: (e: React.FocusEvent<HTMLInputElement>) => {
      if (!hasErr) e.target.style.borderColor = "var(--color-border)";
    },
  });

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12" style={{ background: "var(--color-bg)" }}>
      <div className="w-full max-w-[420px]">

        {/* Logo + heading */}
        <div className="flex items-center gap-3 mb-8">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-xl font-black text-sm text-white shrink-0"
            style={{ background: "var(--color-accent)" }}
          >
            F
          </div>
          <span className="text-sm font-bold tracking-wide text-[var(--color-fg)]">FINTECH PORTAL</span>
        </div>

        <div className="mb-8">
          <div
            className="mb-3 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold"
            style={{ borderColor: "color-mix(in srgb, var(--color-accent) 30%, transparent)", background: "color-mix(in srgb, var(--color-accent) 8%, transparent)", color: "var(--color-accent)" }}
          >
            <UserPlus size={11} />
            Create account
          </div>
          <h2 className="text-2xl font-bold text-[var(--color-fg)]">Get started for free</h2>
          <p className="mt-1 text-sm text-[var(--color-muted)]">Sign up as a borrower to apply for loans and manage draw requests.</p>
        </div>

        {error && (
          <Alert variant="danger" className="mb-5" onClose={() => setError(null)}>{error}</Alert>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">

          {/* Name row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">First Name</label>
              <input
                type="text"
                placeholder="Jane"
                autoComplete="given-name"
                className={inputCls}
                style={inputStyle(!!errors.firstName)}
                {...focusHandlers(!!errors.firstName)}
                {...register("firstName", { required: "Required" })}
              />
              {errors.firstName && <p className="text-xs text-red-400">{errors.firstName.message}</p>}
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">Last Name</label>
              <input
                type="text"
                placeholder="Doe"
                autoComplete="family-name"
                className={inputCls}
                style={inputStyle(!!errors.lastName)}
                {...focusHandlers(!!errors.lastName)}
                {...register("lastName", { required: "Required" })}
              />
              {errors.lastName && <p className="text-xs text-red-400">{errors.lastName.message}</p>}
            </div>
          </div>

          {/* Email */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">Email address</label>
            <input
              type="email"
              placeholder="you@company.com"
              autoComplete="email"
              className={inputCls}
              style={inputStyle(!!errors.email)}
              {...focusHandlers(!!errors.email)}
              {...register("email", {
                required: "Email is required",
                pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Enter a valid email" },
              })}
            />
            {errors.email && <p className="text-xs text-red-400">{errors.email.message}</p>}
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">Password</label>
            <div className="relative">
              <input
                type={showPw ? "text" : "password"}
                placeholder="Min. 8 characters"
                autoComplete="new-password"
                className={`${inputCls} pr-11`}
                style={inputStyle(!!errors.password)}
                {...focusHandlers(!!errors.password)}
                {...register("password", {
                  required: "Password is required",
                  minLength: { value: 8, message: "Must be at least 8 characters" },
                })}
              />
              <button
                type="button"
                onClick={() => setShowPw(v => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded transition-colors"
                style={{ color: "var(--color-muted)" }}
                tabIndex={-1}
              >
                {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            {errors.password && <p className="text-xs text-red-400">{errors.password.message}</p>}
          </div>

          {/* Confirm password */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">Confirm Password</label>
            <input
              type={showPw ? "text" : "password"}
              placeholder="••••••••••"
              autoComplete="new-password"
              className={inputCls}
              style={inputStyle(!!errors.confirmPassword)}
              {...focusHandlers(!!errors.confirmPassword)}
              {...register("confirmPassword", {
                required: "Please confirm your password",
                validate: (v) => v === passwordVal || "Passwords do not match",
              })}
            />
            {errors.confirmPassword && <p className="text-xs text-red-400">{errors.confirmPassword.message}</p>}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-1 flex h-11 w-full items-center justify-center gap-2 rounded-xl font-semibold text-sm transition-all disabled:opacity-60"
            style={{ background: "var(--color-accent)", color: "var(--color-accent-fg)" }}
          >
            {isSubmitting ? <><Spinner size={14} />Creating account…</> : <>Create Account<ArrowRight size={15} /></>}
          </button>
        </form>

        {/* Trust note */}
        <div className="mt-5 flex items-center justify-center gap-1.5">
          <ShieldCheck size={12} style={{ color: "var(--color-muted)" }} />
          <p className="text-[11px] text-[var(--color-muted)]">Your data is encrypted and never shared.</p>
        </div>

        {/* Sign in link */}
        <p className="mt-6 text-center text-sm text-[var(--color-muted)]">
          Already have an account?{" "}
          <a href="/login" className="font-semibold" style={{ color: "var(--color-accent)" }}>
            Sign in
          </a>
        </p>

      </div>
    </div>
  );
}
