"use client";

import { Badge, DataTable } from "@nexus/ui";
import type { Column } from "@nexus/ui";

interface User { id: string; name: string; email: string; role: string; clinic: string; joinedAt: string; status: "ACTIVE"|"INACTIVE" }

const USERS: User[] = [
  { id: "U-01", name: "Demo Admin",         email: "demo.admin@demo-health.com",        role: "ADMIN",        clinic: "—",                         joinedAt: "Jan 2026", status: "ACTIVE"   },
  { id: "U-02", name: "Demo ClinicAdmin",   email: "demo.clinicadmin@demo-health.com",  role: "CLINIC_ADMIN", clinic: "Green Valley Medical",       joinedAt: "Jan 2026", status: "ACTIVE"   },
  { id: "U-03", name: "Dr. Demo",           email: "demo.practitioner@demo-health.com", role: "PRACTITIONER", clinic: "Green Valley Medical",       joinedAt: "Jan 2026", status: "ACTIVE"   },
  { id: "U-04", name: "Demo Patient",       email: "demo.patient@demo-health.com",      role: "PATIENT",      clinic: "Green Valley Medical",       joinedAt: "Jan 2026", status: "ACTIVE"   },
  { id: "U-05", name: "Dr. Sarah Chen",     email: "sarah.chen@demo-health.com",        role: "PRACTITIONER", clinic: "Green Valley Medical",       joinedAt: "Jan 2025", status: "ACTIVE"   },
  { id: "U-06", name: "Dr. Michael R.",     email: "michael.rodriguez@demo-health.com", role: "PRACTITIONER", clinic: "Green Valley Medical",       joinedAt: "Mar 2025", status: "ACTIVE"   },
  { id: "U-07", name: "Dr. James Park",     email: "james.park@demo-health.com",        role: "PRACTITIONER", clinic: "Green Valley Medical",       joinedAt: "Jun 2025", status: "ACTIVE"   },
  { id: "U-08", name: "Emily Carter",       email: "emily.carter@demo-health.com",      role: "PATIENT",      clinic: "Green Valley Medical",       joinedAt: "Feb 2026", status: "ACTIVE"   },
  { id: "U-09", name: "Marcus Williams",    email: "marcus.williams@demo-health.com",   role: "PATIENT",      clinic: "Green Valley Medical",       joinedAt: "Mar 2026", status: "ACTIVE"   },
  { id: "U-10", name: "Liam Walker",        email: "liam.walker@demo-health.com",       role: "CLINIC_ADMIN", clinic: "Bay Area Health Center",     joinedAt: "Nov 2025", status: "ACTIVE"   },
];

const ROLE_COLORS: Record<string, string> = { ADMIN: "#7c3aed", CLINIC_ADMIN: "#0EA5E9", PRACTITIONER: "#10b981", PATIENT: "#f59e0b" };

const columns: Column<User>[] = [
  { key: "name",     header: "Name",   sortKey: "name",
    cell: r => (
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-xl text-xs font-black shrink-0"
          style={{ background: `color-mix(in srgb, ${ROLE_COLORS[r.role] ?? "var(--color-accent)"} 14%, transparent)`, color: ROLE_COLORS[r.role] ?? "var(--color-accent)" }}>
          {r.name.split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase()}
        </div>
        <div><p className="text-sm font-medium text-[var(--color-fg)]">{r.name}</p><p className="text-[10px] text-[var(--color-muted)]">{r.email}</p></div>
      </div>
    ),
  },
  { key: "role",     header: "Role",     cell: r => <span className="text-xs font-semibold rounded-full px-2 py-0.5" style={{ background: `color-mix(in srgb, ${ROLE_COLORS[r.role]??""} 12%, transparent)`, color: ROLE_COLORS[r.role] }}>{r.role.replace("_"," ")}</span> },
  { key: "clinic",   header: "Clinic",   cell: r => <span className="text-sm text-[var(--color-muted)]">{r.clinic}</span> },
  { key: "joinedAt", header: "Joined",   sortKey: "joinedAt", cell: r => <span className="text-sm text-[var(--color-muted)]">{r.joinedAt}</span> },
  { key: "status",   header: "Status",   align: "right", cell: r => <Badge variant={r.status==="ACTIVE"?"success":"default"} dot>{r.status}</Badge> },
];

export default function AdminUsersPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-fg)]">Users</h1>
        <p className="text-sm text-[var(--color-muted)] mt-0.5">All platform users across all clinics</p>
      </div>
      <DataTable columns={columns} data={USERS} keyExtractor={r => r.id}
        searchPlaceholder="Search users…" defaultSort={{ key: "joinedAt", dir: "desc" }} />
    </div>
  );
}
