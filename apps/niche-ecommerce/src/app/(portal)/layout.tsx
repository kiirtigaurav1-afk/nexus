"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@nexus/auth";
import { EcommerceShell } from "@/components/ecommerce-shell";
import { TenantThemeLoader } from "@/components/tenant-theme-loader";
import { PageLoader, Toaster } from "@nexus/ui";

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { accessToken, isHydrated } = useAuthStore();

  useEffect(() => {
    if (isHydrated && !accessToken) router.replace("/login");
  }, [isHydrated, accessToken, router]);

  if (!isHydrated) return <PageLoader />;
  if (!accessToken) return null;

  return (
    <EcommerceShell>
      <TenantThemeLoader />
      {children}
      <Toaster />
    </EcommerceShell>
  );
}
