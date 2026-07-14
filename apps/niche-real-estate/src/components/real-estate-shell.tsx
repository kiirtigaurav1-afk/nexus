"use client";

import { usePathname, useRouter } from "next/navigation";
import { PortalShell } from "@nexus/ui";
import { useAuthStore } from "@nexus/auth";
import type { NavGroup } from "@nexus/ui";
import {
  LayoutDashboard, Building2, Users, Settings,
  UserCheck, TrendingUp, MapPin, Calendar, Search, Heart, FileText,
} from "lucide-react";

const SZ = 17;

const ADMIN_NAV: NavGroup[] = [
  {
    items: [
      { id: "dashboard", label: "Dashboard",    icon: <LayoutDashboard size={SZ} />, href: "/admin/dashboard" },
      { id: "listings",  label: "Listings",     icon: <Building2       size={SZ} />, href: "/admin/listings"  },
      { id: "leads",     label: "Leads",        icon: <UserCheck       size={SZ} />, href: "/admin/leads"     },
      { id: "agents",    label: "Agents",       icon: <Users           size={SZ} />, href: "/admin/agents"    },
    ],
  },
  {
    label: "Management",
    items: [
      { id: "users",    label: "Users",    icon: <Users    size={SZ} />, href: "/admin/users"    },
      { id: "settings", label: "Settings", icon: <Settings size={SZ} />, href: "/admin/settings" },
    ],
  },
];

const BROKER_NAV: NavGroup[] = [
  {
    items: [
      { id: "dashboard",   label: "Dashboard",   icon: <LayoutDashboard size={SZ} />, href: "/broker/dashboard"   },
      { id: "listings",    label: "Listings",    icon: <Building2       size={SZ} />, href: "/broker/listings"    },
      { id: "agents",      label: "My Agents",   icon: <Users           size={SZ} />, href: "/broker/agents"      },
      { id: "leads",       label: "Leads",       icon: <UserCheck       size={SZ} />, href: "/broker/leads"       },
      { id: "commissions", label: "Commissions", icon: <TrendingUp      size={SZ} />, href: "/broker/commissions" },
    ],
  },
  {
    label: "Account",
    items: [
      { id: "settings", label: "Settings", icon: <Settings size={SZ} />, href: "/broker/settings" },
    ],
  },
];

const AGENT_NAV: NavGroup[] = [
  {
    items: [
      { id: "dashboard", label: "Dashboard",    icon: <LayoutDashboard size={SZ} />, href: "/agent/dashboard" },
      { id: "listings",  label: "My Listings",  icon: <Building2       size={SZ} />, href: "/agent/listings"  },
      { id: "leads",     label: "My Leads",     icon: <UserCheck       size={SZ} />, href: "/agent/leads"     },
      { id: "schedule",  label: "Schedule",     icon: <Calendar        size={SZ} />, href: "/agent/schedule"  },
    ],
  },
  {
    label: "Account",
    items: [
      { id: "settings", label: "Settings", icon: <Settings size={SZ} />, href: "/agent/settings" },
    ],
  },
];

const BUYER_NAV: NavGroup[] = [
  {
    items: [
      { id: "dashboard", label: "Dashboard",  icon: <LayoutDashboard size={SZ} />, href: "/buyer/dashboard" },
      { id: "search",    label: "Browse",     icon: <Search          size={SZ} />, href: "/buyer/search"    },
      { id: "saved",     label: "Saved",      icon: <Heart           size={SZ} />, href: "/buyer/saved"     },
      { id: "offers",    label: "My Offers",  icon: <FileText        size={SZ} />, href: "/buyer/offers"    },
    ],
  },
  {
    label: "Account",
    items: [
      { id: "settings", label: "Settings", icon: <Settings size={SZ} />, href: "/buyer/settings" },
    ],
  },
];

const LOGO = (
  <div
    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-black text-sm"
    style={{ background: "var(--color-accent)", color: "var(--color-accent-fg)" }}
  >
    <MapPin size={14} />
  </div>
);

export function RealEstateShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router   = useRouter();
  const { firstName, lastName, email, role, clearSession } = useAuthStore();

  const isAdmin  = role === "ADMIN"   || role === "SUPER_ADMIN";
  const isBroker = role === "MANAGER";
  const isAgent  = role === "STAFF";
  const base     = isAdmin ? "/admin" : isBroker ? "/broker" : isAgent ? "/agent" : "/buyer";

  const nav = isAdmin ? ADMIN_NAV : isBroker ? BROKER_NAV : isAgent ? AGENT_NAV : BUYER_NAV;

  return (
    <PortalShell
      navGroups={nav}
      logo={LOGO}
      brandName="Real Estate CRM"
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
