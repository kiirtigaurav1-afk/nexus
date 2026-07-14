"use client";

import { Badge, Button, DataTable } from "@nexus/ui";
import type { Column } from "@nexus/ui";

interface Practitioner { id: string; name: string; specialty: string; email: string; phone: string; patientsCount: number; joinedAt: string; status: "ACTIVE"|"ON_LEAVE"|"INACTIVE" }

const PRACTITIONERS: Practitioner[] = [
  { id: "PR-01", name: "Dr. Sarah Chen",        specialty: "Cardiology",        email: "sarah.chen@demo-health.com",      phone: "+1 555-0201", patientsCount: 112, joinedAt: "Jan 2025", status: "ACTIVE"   },
  { id: "PR-02", name: "Dr. Michael Rodriguez", specialty: "Internal Medicine", email: "michael.rodriguez@demo-health.com",phone: "+1 555-0202", patientsCount: 98,  joinedAt: "Mar 2025", status: "ACTIVE"   },
  { id: "PR-03", name: "Dr. James Park",        specialty: "Orthopedics",       email: "james.park@demo-health.com",      phone: "+1 555-0203", patientsCount: 76,  joinedAt: "Jun 2025", status: "ACTIVE"   },
  { id: "PR-04", name: "Dr. Rachel Torres",     specialty: "Pediatrics",        email: "rachel.torres@demo-health.com",   phone: "+1 555-0204", patientsCount: 143, joinedAt: "Aug 2025", status: "ACTIVE"   },
  { id: "PR-05", name: "Dr. Demo Practitioner", specialty: "General Practice",  email: "demo.practitioner@demo-health.com",phone:"+1 555-0001", patientsCount: 45,  joinedAt: "Jan 2026", status: "ACTIVE"   },
  { id: "PR-06", name: "Dr. Kevin Moore",       specialty: "Dermatology",       email: "kevin.moore@demo-health.com",     phone: "+1 555-0205", patientsCount: 0,   joinedAt: "Jul 2026", status: "ON_LEAVE" },
];

const STATUS_VARIANT: Record<string, any> = { ACTIVE: "success", ON_LEAVE: "warning", INACTIVE: "default" };

function Avatar({ name }: { name: string }) {
  const i = name.replace("Dr. ","").split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase();
  return <div className="flex h-9 w-9 items-center justify-center rounded-xl text-xs font-black shrink-0" style={{ background: "color-mix(in srgb, var(--color-accent) 14%, transparent)", color: "var(--color-accent)" }}>{i}</div>;
}

const columns: Column<Practitioner>[] = [
  { key: "name",          header: "Practitioner", sortKey: "name",
    cell: r => <div className="flex items-center gap-3"><Avatar name={r.name} /><div><p className="text-sm font-semibold text-[var(--color-fg)]">{r.name}</p><p className="text-[10px] text-[var(--color-muted)]">{r.specialty}</p></div></div> },
  { key: "email",         header: "Email",          cell: r => <span className="text-sm text-[var(--color-muted)]">{r.email}</span> },
  { key: "patientsCount", header: "Patients",        align: "right", sortKey: "patientsCount", cell: r => <span className="text-sm tabular-nums font-semibold">{r.patientsCount}</span> },
  { key: "joinedAt",      header: "Joined",          cell: r => <span className="text-sm text-[var(--color-muted)]">{r.joinedAt}</span> },
  { key: "status",        header: "Status",          align: "right", cell: r => <Badge variant={STATUS_VARIANT[r.status]} dot>{r.status.replace("_"," ")}</Badge> },
];

export default function ClinicAdminPractitionersPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-fg)]">Practitioners</h1>
          <p className="text-sm text-[var(--color-muted)] mt-0.5">Manage your clinic's medical staff</p>
        </div>
        <Button size="sm">+ Invite Practitioner</Button>
      </div>
      <DataTable columns={columns} data={PRACTITIONERS} keyExtractor={r => r.id}
        searchPlaceholder="Search practitioners…" defaultSort={{ key: "patientsCount", dir: "desc" }} />
    </div>
  );
}
