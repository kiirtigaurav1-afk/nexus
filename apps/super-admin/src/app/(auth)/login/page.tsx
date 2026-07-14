"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { Button, Input, Alert } from "@nexus/ui";
import { apiFetch } from "@nexus/api-client";
import { useAuthStore } from "@nexus/auth";
import type { AuthResponse } from "@nexus/types";

interface LoginForm {
  email: string;
  password: string;
}

export default function LoginPage() {
  const router = useRouter();
  const setSession = useAuthStore((s) => s.setSession);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>();

  const onSubmit = async (data: LoginForm) => {
    setError(null);
    try {
      const res = await apiFetch<AuthResponse>("/auth/login", {
        method: "POST",
        body: data,
      });
      if (res.user.role !== "SUPER_ADMIN") {
        setError("Access denied. Super-admin credentials required.");
        return;
      }
      setSession({
        userId: res.user.id,
        email: res.user.email,
        firstName: res.user.firstName,
        lastName: res.user.lastName,
        role: res.user.role,
        nicheId: res.user.nicheId,
        accessToken: res.accessToken,
        refreshToken: res.refreshToken,
      });
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message ?? "Login failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo mark */}
        <div className="mb-8 text-center">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-accent)] text-white text-xl font-black mb-3">
            N
          </div>
          <h1 className="text-xl font-bold text-[var(--color-fg)]">Nexus Control Room</h1>
          <p className="text-sm text-[var(--color-muted)] mt-1">Super-admin access only</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          {error && (
            <Alert variant="danger" onClose={() => setError(null)}>
              {error}
            </Alert>
          )}

          <Input
            label="Email"
            type="email"
            placeholder="superadmin@nexus.dev"
            error={errors.email?.message}
            {...register("email", { required: "Email is required" })}
          />

          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            error={errors.password?.message}
            {...register("password", { required: "Password is required" })}
          />

          <Button type="submit" loading={isSubmitting} size="lg" className="w-full mt-2">
            Sign In
          </Button>
        </form>
      </div>
    </div>
  );
}