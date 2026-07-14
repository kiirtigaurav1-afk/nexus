"use client";

import { usePathname, useRouter } from "next/navigation";
import { PortalShell } from "@nexus/ui";
import { useAuthStore } from "@nexus/auth";
import type { NavGroup } from "@nexus/ui";
import {
  LayoutDashboard, FileText, ArrowUpCircle, Users, Settings, CreditCard,
  Briefcase, CalendarClock, Building2,
} from "lucide-react";

const SZ = 17;

const ADMIN_NAV: NavGroup[] = [
  {
    items: [
      { id: "dashboard", label: "Dashboard",         icon: <LayoutDashboard size={SZ} />, href: "/admin/dashboard" },
      { id: "loans",     label: "Loan Applications", icon: <FileText        size={SZ} />, href: "/admin/loans" },
      { id: "draws",     label: "Draw Requests",     icon: <ArrowUpCircle   size={SZ} />, href: "/admin/draws" },
    ],
  },
  {
    label: "Management",
    items: [
      { id: "users",    label: "Users",    icon: <Users    size={SZ} />, href: "/admin/users" },
      { id: "settings", label: "Settings", icon: <Settings size={SZ} />, href: "/admin/settings" },
    ],
  },
];

const LENDER_NAV: NavGroup[] = [
  {
    items: [
      { id: "dashboard",  label: "Dashboard",  icon: <LayoutDashboard size={SZ} />, href: "/lender/dashboard"  },
      { id: "portfolio",  label: "Portfolio",  icon: <Briefcase       size={SZ} />, href: "/lender/portfolio"  },
      { id: "repayments", label: "Repayments", icon: <CalendarClock   size={SZ} />, href: "/lender/repayments" },
      { id: "borrowers",  label: "Borrowers",  icon: <Building2       size={SZ} />, href: "/lender/borrowers"  },
    ],
  },
  {
    label: "Account",
    items: [
      { id: "settings", label: "Settings", icon: <Settings size={SZ} />, href: "/lender/settings" },
    ],
  },
];

const CLIENT_NAV: NavGroup[] = [
  {
    items: [
      { id: "dashboard", label: "Dashboard",     icon: <LayoutDashboard size={SZ} />, href: "/client/dashboard" },
      { id: "loans",     label: "My Loans",      icon: <CreditCard      size={SZ} />, href: "/client/loans" },
      { id: "draws",     label: "Draw Requests", icon: <ArrowUpCircle   size={SZ} />, href: "/client/draws" },
    ],
  },
  {
    label: "Account",
    items: [
      { id: "settings", label: "Settings", icon: <Settings size={SZ} />, href: "/client/settings" },
    ],
  },
];

const LOGO = (
  <div
    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-black text-sm"
    style={{ background: "var(--color-accent)", color: "var(--color-accent-fg)" }}
  >
    F
  </div>
);

export function FintechShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router   = useRouter();
  const { firstName, lastName, email, role, clearSession } = useAuthStore();

  const isAdmin  = role === "ADMIN"  || role === "SUPER_ADMIN";
  const isLender = role === "LENDER" || role === "MANAGER";
  const base     = isAdmin ? "/admin" : isLender ? "/lender" : "/client";

  return (
    <PortalShell
      navGroups={isAdmin ? ADMIN_NAV : isLender ? LENDER_NAV : CLIENT_NAV}
      logo={LOGO}
      brandName="Fintech Portal"
      user={{
        name:  `${firstName ?? ""} ${lastName ?? ""}`.trim() || "User",
        email: email ?? "",
      }}
      activeHref={pathname}
      onLogout={() => { clearSession(); router.push("/login"); }}
      profileHref={`${base}/profile`}
      changePasswordHref={`${base}/change-password`}
    >
      {children}
    </PortalShell>
  );
}