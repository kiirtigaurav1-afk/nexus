"use client";

import { usePathname, useRouter } from "next/navigation";
import { PortalShell } from "@nexus/ui";
import { useAuthStore } from "@nexus/auth";
import type { NavGroup } from "@nexus/ui";
import {
  LayoutDashboard, Calendar, Users, FileText, Activity,
  Settings, ClipboardList, Building2, CreditCard, Stethoscope,
  UserCheck, BarChart3, Clock, TrendingUp, Receipt,
} from "lucide-react";

const SZ = 17;

const ADMIN_NAV: NavGroup[] = [
  {
    items: [
      { id: "dashboard",  label: "Dashboard",  icon: <LayoutDashboard size={SZ} />, href: "/admin/dashboard"  },
      { id: "clinics",    label: "Clinics",    icon: <Building2       size={SZ} />, href: "/admin/clinics"    },
      { id: "users",      label: "Users",      icon: <Users           size={SZ} />, href: "/admin/users"      },
      { id: "analytics",  label: "Analytics",  icon: <BarChart3       size={SZ} />, href: "/admin/analytics"  },
    ],
  },
  {
    label: "System",
    items: [
      { id: "settings", label: "Settings", icon: <Settings size={SZ} />, href: "/admin/settings" },
    ],
  },
];

const CLINIC_ADMIN_NAV: NavGroup[] = [
  {
    items: [
      { id: "dashboard",     label: "Dashboard",     icon: <LayoutDashboard size={SZ} />, href: "/clinic-admin/dashboard"     },
      { id: "appointments",  label: "Appointments",  icon: <Calendar        size={SZ} />, href: "/clinic-admin/appointments"  },
      { id: "practitioners", label: "Practitioners", icon: <Stethoscope     size={SZ} />, href: "/clinic-admin/practitioners" },
      { id: "patients",      label: "Patients",      icon: <Users           size={SZ} />, href: "/clinic-admin/patients"      },
      { id: "billing",       label: "Billing",       icon: <CreditCard      size={SZ} />, href: "/clinic-admin/billing"       },
    ],
  },
  {
    label: "Account",
    items: [
      { id: "settings", label: "Settings", icon: <Settings size={SZ} />, href: "/clinic-admin/settings" },
    ],
  },
];

const PRACTITIONER_NAV: NavGroup[] = [
  {
    items: [
      { id: "dashboard",    label: "Dashboard",    icon: <LayoutDashboard size={SZ} />, href: "/practitioner/dashboard"    },
      { id: "appointments", label: "Appointments", icon: <Calendar        size={SZ} />, href: "/practitioner/appointments" },
      { id: "patients",     label: "Patients",     icon: <UserCheck       size={SZ} />, href: "/practitioner/patients"     },
      { id: "prescriptions",label: "Prescriptions",icon: <ClipboardList   size={SZ} />, href: "/practitioner/prescriptions"},
      { id: "schedule",     label: "Schedule",     icon: <Clock           size={SZ} />, href: "/practitioner/schedule"     },
      { id: "earnings",     label: "Earnings",     icon: <TrendingUp      size={SZ} />, href: "/practitioner/earnings"     },
    ],
  },
  {
    label: "Account",
    items: [
      { id: "settings", label: "Settings", icon: <Settings size={SZ} />, href: "/practitioner/settings" },
    ],
  },
];

const PATIENT_NAV: NavGroup[] = [
  {
    items: [
      { id: "dashboard",    label: "Dashboard",     icon: <LayoutDashboard size={SZ} />, href: "/patient/dashboard"     },
      { id: "appointments", label: "Appointments",  icon: <Calendar        size={SZ} />, href: "/patient/appointments"  },
      { id: "vitals",       label: "Vitals",        icon: <Activity        size={SZ} />, href: "/patient/vitals"        },
      { id: "prescriptions",label: "Prescriptions", icon: <ClipboardList   size={SZ} />, href: "/patient/prescriptions" },
      { id: "records",      label: "Medical Records",icon: <FileText       size={SZ} />, href: "/patient/records"       },
      { id: "billing",      label: "Billing",       icon: <Receipt         size={SZ} />, href: "/patient/billing"       },
    ],
  },
  {
    label: "Account",
    items: [
      { id: "settings", label: "Settings", icon: <Settings size={SZ} />, href: "/patient/settings" },
    ],
  },
];

const LOGO = (
  <div
    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-black text-sm"
    style={{ background: "var(--color-accent)", color: "var(--color-accent-fg)" }}
  >
    <Stethoscope size={16} />
  </div>
);

export function HealthShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router   = useRouter();
  const { firstName, lastName, email, role, clearSession } = useAuthStore();

  const isAdmin       = role === "ADMIN" || role === "SUPER_ADMIN";
  const isClinicAdmin = role === "CLINIC_ADMIN";
  const isPractitioner = role === "PRACTITIONER";

  const navGroups = isAdmin ? ADMIN_NAV : isClinicAdmin ? CLINIC_ADMIN_NAV : isPractitioner ? PRACTITIONER_NAV : PATIENT_NAV;
  const base      = isAdmin ? "/admin" : isClinicAdmin ? "/clinic-admin" : isPractitioner ? "/practitioner" : "/patient";

  return (
    <PortalShell
      navGroups={navGroups}
      logo={LOGO}
      brandName="Health Portal"
      user={{ name: `${firstName ?? ""} ${lastName ?? ""}`.trim() || "User", email: email ?? "" }}
      activeHref={pathname}
      onLogout={() => { clearSession(); router.push("/login"); }}
      profileHref={`${base}/profile`}
      changePasswordHref={`${base}/change-password`}
    >
      {children}
    </PortalShell>
  );
}
