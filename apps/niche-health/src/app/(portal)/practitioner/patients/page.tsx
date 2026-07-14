"use client";

import { Badge, DataTable } from "@nexus/ui";
import type { Column } from "@nexus/ui";

interface Patient { id: string; name: string; dob: string; gender: string; phone: string; condition: string; lastVisit: string; nextVisit: string; status: "ACTIVE" | "INACTIVE" }

const PATIENTS: Patient[] = [
  { id: "P-01", name: "Emily Carter",    dob: "1985-03-22", gender: "Female", phone: "+1 555-0101", condition: "Annual checkup",   lastVisit: "Jul 10, 2026", nextVisit: "Jan 10, 2027", status: "ACTIVE"   },
  { id: "P-02", name: "Marcus Williams", dob: "1978-07-14", gender: "Male",   phone: "+1 555-0102", condition: "Type 2 Diabetes",  lastVisit: "Jun 28, 2026", nextVisit: "Sep 28, 2026", status: "ACTIVE"   },
  { id: "P-03", name: "Priya Patel",     dob: "1992-11-05", gender: "Female", phone: "+1 555-0103", condition: "Post-surgery",     lastVisit: "Jun 22, 2026", nextVisit: "Jul 22, 2026", status: "ACTIVE"   },
  { id: "P-04", name: "Noah Robinson",   dob: "1969-02-18", gender: "Male",   phone: "+1 555-0104", condition: "Hypertension",     lastVisit: "Jun 15, 2026", nextVisit: "Sep 15, 2026", status: "ACTIVE"   },
  { id: "P-05", name: "Olivia Bennett",  dob: "1990-09-30", gender: "Female", phone: "+1 555-0105", condition: "Biopsy follow-up", lastVisit: "Jun 08, 2026", nextVisit: "Jul 08, 2026", status: "ACTIVE"   },
  { id: "P-06", name: "Ethan Hughes",    dob: "1982-06-25", gender: "Male",   phone: "+1 555-0106", condition: "Annual physical",  lastVisit: "Mar 10, 2026", nextVisit: "Jul 15, 2026", status: "ACTIVE"   },
  { id: "P-07", name: "Ava Foster",      dob: "1975-01-12", gender: "Female", phone: "+1 555-0107", condition: "Shoulder injury",  lastVisit: "May 20, 2026", nextVisit: "Jul 14, 2026", status: "ACTIVE"   },
  { id: "P-08", name: "Liam Walker",     dob: "1988-04-08", gender: "Male",   phone: "+1 555-0108", condition: "Back pain",        lastVisit: "Jul 03, 2026", nextVisit: "Oct 03, 2026", status: "ACTIVE"   },
  { id: "P-09", name: "Sophia Adams",    dob: "1996-12-19", gender: "Female", phone: "+1 555-0109", condition: "Biopsy cleared",   lastVisit: "Jun 28, 2026", nextVisit: "Dec 28, 2026", status: "ACTIVE"   },
  { id: "P-10", name: "Demo Patient",    dob: "1990-01-01", gender: "Male",   phone: "+1 555-0001", condition: "Annual checkup",   lastVisit: "Jun 28, 2026", nextVisit: "Jul 12, 2026", status: "ACTIVE"   },
];

function Avatar({ name }: { name: string }) {
  const i = name.split(" ").map(w => w[0]).join("").slice(0,2).toUpperCase();
  return (
    <div className="flex h-9 w-9 items-center justify-center rounded-xl text-xs font-black shrink-0"
      style={{ background: "color-mix(in srgb, var(--color-accent) 14%, transparent)", color: "var(--color-accent)" }}>{i}</div>
  );
}

const columns: Column<Patient>[] = [
  { key: "name",      header: "Patient",     sortKey: "name",
    cell: r => (
      <div className="flex items-center gap-3">
        <Avatar name={r.name} />
        <div><p className="text-sm font-semibold text-[var(--color-fg)]">{r.name}</p><p className="text-[10px] text-[var(--color-muted)]">{r.gender} · DOB {new Date(r.dob).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})}</p></div>
      </div>
    ),
  },
  { key: "phone",     header: "Phone",       cell: r => <span className="text-sm tabular-nums text-[var(--color-muted)]">{r.phone}</span> },
  { key: "condition", header: "Condition",   cell: r => <span className="text-sm text-[var(--color-fg)]">{r.condition}</span> },
  { key: "lastVisit", header: "Last Visit",  sortKey: "lastVisit", cell: r => <span className="text-sm tabular-nums text-[var(--color-muted)]">{r.lastVisit}</span> },
  { key: "nextVisit", header: "Next Visit",  cell: r => <span className="text-sm tabular-nums text-[var(--color-accent)]">{r.nextVisit}</span> },
  { key: "status",    header: "Status",      align: "right", cell: r => <Badge variant={r.status === "ACTIVE" ? "success" : "default"} dot>{r.status}</Badge> },
];

export default function PractitionerPatientsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-fg)]">My Patients</h1>
        <p className="text-sm text-[var(--color-muted)] mt-0.5">{PATIENTS.length} patients under your care</p>
      </div>
      <DataTable columns={columns} data={PATIENTS} keyExtractor={r => r.id}
        searchPlaceholder="Search patients…" defaultSort={{ key: "lastVisit", dir: "desc" }} />
    </div>
  );
}
