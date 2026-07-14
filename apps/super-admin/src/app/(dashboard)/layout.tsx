"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@nexus/auth";
import { AdminShell } from "@/components/admin-shell";
import { PageLoader } from "@nexus/ui";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { accessToken, role, isHydrated } = useAuthStore();

  useEffect(() => {
    if (!isHydrated) return;
    if (!accessToken || role !== "SUPER_ADMIN") {
      router.replace("/login");
    }
  }, [isHydrated, accessToken, role, router]);

  if (!isHydrated) return <PageLoader />;
  if (!accessToken || role !== "SUPER_ADMIN") return null;

  return <AdminShell>{children}</AdminShell>;
}