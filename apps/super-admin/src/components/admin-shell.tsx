"use client";

import { usePathname, useRouter } from "next/navigation";
import { PortalShell } from "@nexus/ui";
import { useAuthStore } from "@nexus/auth";
import type { NavGroup } from "@nexus/ui";

const NAV: NavGroup[] = [
  {
    items: [
      { id: "dashboard", label: "Dashboard", icon: "⬛", href: "/dashboard" },
      { id: "niches", label: "Niche Control", icon: "◉", href: "/niches" },
      { id: "tenants", label: "Tenants", icon: "🏢", href: "/tenants" },
      { id: "users", label: "Users", icon: "👤", href: "/users" },
    ],
  },
  {
    label: "Configuration",
    items: [
      { id: "themes", label: "Themes", icon: "🎨", href: "/themes" },
      { id: "roles", label: "Roles & Permissions", icon: "🔑", href: "/roles" },
      { id: "impersonate", label: "Impersonate", icon: "🎭", href: "/impersonate" },
    ],
  },
];

const LOGO = (
  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--color-accent)] text-white text-xs font-black">
    N
  </div>
);

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { firstName, lastName, email, clearSession } = useAuthStore();

  const handleLogout = () => {
    clearSession();
    router.push("/login");
  };

  return (
    <PortalShell
      navGroups={NAV}
      logo={LOGO}
      brandName="Nexus"
      user={{
        name: `${firstName ?? ""} ${lastName ?? ""}`.trim() || "Super Admin",
        email: email ?? "",
      }}
      activeHref={pathname}
      onLogout={handleLogout}
    >
      {children}
    </PortalShell>
  );
}