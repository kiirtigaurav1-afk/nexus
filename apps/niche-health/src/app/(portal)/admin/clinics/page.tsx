"use client";

import { Badge, Button, DataTable } from "@nexus/ui";
import type { Column } from "@nexus/ui";

interface Clinic { id: string; name: string; location: string; adminName: string; practitioners: number; patients: number; plan: "Starter"|"Professional"|"Enterprise"; joinedAt: string; status: "ACTIVE"|"INACTIVE"|"SUSPENDED" }

const CLINICS: Clinic[] = [
  { id: "C-01", name: "Green Valley Medical",    location: "San Francisco, CA", adminName: "Demo ClinicAdmin",  practitioners: 5,  patients: 523,  plan: "Professional", joinedAt: "Jan 2026", status: "ACTIVE"   },
  { id: "C-02", name: "Bay Area Health Center",  location: "Oakland, CA",       adminName: "Liam Walker",       practitioners: 8,  patients: 892,  plan: "Enterprise",   joinedAt: "Nov 2025", status: "ACTIVE"   },
  { id: "C-03", name: "Sunrise Family Clinic",   location: "San Jose, CA",      adminName: "Amanda Torres",     practitioners: 3,  patients: 248,  plan: "Starter",      joinedAt: "Mar 2026", status: "ACTIVE"   },
  { id: "C-04", name: "Pacific Coast Medical",   location: "Santa Cruz, CA",    adminName: "Brian Chen",        practitioners: 6,  patients: 411,  plan: "Professional", joinedAt: "Feb 2026", status: "ACTIVE"   },
  { id: "C-05", name: "Redwood Health Partners", location: "Palo Alto, CA",     adminName: "Sandra Kim",        practitioners: 12, patients: 1240, plan: "Enterprise",   joinedAt: "Sep 2025", status: "ACTIVE"   },
  { id: "C-06", name: "Harbor View Clinic",      location: "Monterey, CA",      adminName: "Kevin Moore",       practitioners: 4,  patients: 180,  plan: "Starter",      joinedAt: "May 2026", status: "INACTIVE" },
];

const STATUS_VARIANT: Record<string, any> = { ACTIVE: "success", INACTIVE: "default", SUSPENDED: "danger" };
const PLAN_COLORS: Record<string, string>  = { Starter: "#10b981", Professional: "#0EA5E9", Enterprise: "#a78bfa" };

const columns: Column<Clinic>[] = [
  { key: "name",         header: "Clinic",           sortKey: "name",         cell: r => <div><p className="text-sm font-semibold text-[var(--color-fg)]">{r.name}</p><p className="text-[10px] text-[var(--color-muted)]">{r.location}</p></div> },
  { key: "adminName",    header: "Admin",                                      cell: r => <span className="text-sm text-[var(--color-muted)]">{r.adminName}</span> },
  { key: "practitioners",header: "Practitioners",    align: "right", sortKey: "practitioners", cell: r => <span className="text-sm tabular-nums">{r.practitioners}</span> },
  { key: "patients",     header: "Patients",         align: "right", sortKey: "patients",      cell: r => <span className="text-sm tabular-nums">{r.patients.toLocaleString()}</span> },
  { key: "plan",         header: "Plan",             cell: r => <span className="text-xs font-semibold rounded-full px-2 py-0.5" style={{ background: `color-mix(in srgb, ${PLAN_COLORS[r.plan]} 12%, transparent)`, color: PLAN_COLORS[r.plan] }}>{r.plan}</span> },
  { key: "joinedAt",     header: "Joined",                                     cell: r => <span className="text-sm text-[var(--color-muted)]">{r.joinedAt}</span> },
  { key: "status",       header: "Status",           align: "right",           cell: r => <Badge variant={STATUS_VARIANT[r.status]} dot>{r.status}</Badge> },
];

export default function AdminClinicsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-fg)]">Clinics</h1>
          <p className="text-sm text-[var(--color-muted)] mt-0.5">All registered clinics on the platform</p>
        </div>
        <Button size="sm">+ Add Clinic</Button>
      </div>
      <DataTable columns={columns} data={CLINICS} keyExtractor={r => r.id}
        searchPlaceholder="Search clinics…" defaultSort={{ key: "patients", dir: "desc" }} />
    </div>
  );
}
