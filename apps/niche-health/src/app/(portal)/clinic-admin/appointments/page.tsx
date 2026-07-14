"use client";

import { useState } from "react";
import { Badge, DataTable } from "@nexus/ui";
import type { Column } from "@nexus/ui";
import { Video, MapPin } from "lucide-react";

interface Appt { id: string; patient: string; practitioner: string; type: string; status: string; scheduledAt: string; durationMin: number; isVirtual: boolean; consultationFee: number }

const APPOINTMENTS: Appt[] = [
  { id: "A-01", patient: "Emily Carter",    practitioner: "Dr. Chen",      type: "CHECKUP",      status: "CONFIRMED",  scheduledAt: "2026-07-10T09:00:00Z", durationMin: 30, isVirtual: false, consultationFee: 150 },
  { id: "A-02", patient: "Marcus Williams", practitioner: "Dr. Rodriguez", type: "CONSULTATION", status: "SCHEDULED",  scheduledAt: "2026-07-10T10:30:00Z", durationMin: 30, isVirtual: false, consultationFee: 160 },
  { id: "A-03", patient: "Demo Patient",    practitioner: "Dr. Practitioner",type:"CONSULTATION",status: "CONFIRMED",  scheduledAt: "2026-07-12T14:00:00Z", durationMin: 30, isVirtual: false, consultationFee: 150 },
  { id: "A-04", patient: "Demo Patient",    practitioner: "Dr. Chen",      type: "FOLLOW_UP",    status: "SCHEDULED",  scheduledAt: "2026-07-17T10:30:00Z", durationMin: 20, isVirtual: true,  consultationFee: 120 },
  { id: "A-05", patient: "Priya Patel",     practitioner: "Dr. Park",      type: "FOLLOW_UP",    status: "COMPLETED",  scheduledAt: "2026-07-03T11:00:00Z", durationMin: 20, isVirtual: false, consultationFee: 200 },
  { id: "A-06", patient: "Noah Robinson",   practitioner: "Dr. Chen",      type: "CONSULTATION", status: "NO_SHOW",    scheduledAt: "2026-07-05T09:00:00Z", durationMin: 30, isVirtual: false, consultationFee: 150 },
  { id: "A-07", patient: "Olivia Bennett",  practitioner: "Dr. Rodriguez", type: "PROCEDURE",    status: "COMPLETED",  scheduledAt: "2026-06-20T11:00:00Z", durationMin: 60, isVirtual: false, consultationFee: 400 },
  { id: "A-08", patient: "Ethan Hughes",    practitioner: "Dr. Practitioner",type:"CHECKUP",     status: "SCHEDULED",  scheduledAt: "2026-07-15T09:00:00Z", durationMin: 30, isVirtual: true,  consultationFee: 120 },
  { id: "A-09", patient: "Ava Foster",      practitioner: "Dr. Park",      type: "FOLLOW_UP",    status: "CONFIRMED",  scheduledAt: "2026-07-14T14:00:00Z", durationMin: 20, isVirtual: false, consultationFee: 180 },
  { id: "A-10", patient: "Demo Patient",    practitioner: "Dr. Practitioner",type:"CHECKUP",     status: "COMPLETED",  scheduledAt: "2026-06-10T14:00:00Z", durationMin: 45, isVirtual: false, consultationFee: 200 },
];

const STATUS_VARIANT: Record<string, any> = { SCHEDULED: "warning", CONFIRMED: "info", COMPLETED: "success", CANCELLED: "default", NO_SHOW: "danger" };
const TYPE_COLORS: Record<string, string>  = { CONSULTATION: "#0EA5E9", FOLLOW_UP: "#10b981", PROCEDURE: "#f59e0b", CHECKUP: "#a78bfa" };

const columns: Column<Appt>[] = [
  { key: "patient",      header: "Patient",       sortKey: "patient",  cell: r => <span className="text-sm font-medium text-[var(--color-fg)]">{r.patient}</span> },
  { key: "practitioner", header: "Practitioner",                       cell: r => <span className="text-sm text-[var(--color-muted)]">{r.practitioner}</span> },
  { key: "type",         header: "Type",           cell: r => <span className="text-xs font-semibold rounded-full px-2 py-0.5" style={{ background: `color-mix(in srgb, ${TYPE_COLORS[r.type]} 12%, transparent)`, color: TYPE_COLORS[r.type] }}>{r.type.replace("_"," ")}</span> },
  { key: "date",         header: "Date",           sortKey: "scheduledAt", cell: r => <span className="text-sm tabular-nums text-[var(--color-muted)]">{new Date(r.scheduledAt).toLocaleDateString("en-US",{month:"short",day:"numeric"})}</span> },
  { key: "mode",         header: "Mode",           cell: r => <div className="flex items-center gap-1.5">{r.isVirtual?<Video size={13} style={{color:"#0EA5E9"}}/>:<MapPin size={13} style={{color:"var(--color-muted)"}}/>}<span className="text-sm">{r.isVirtual?"Virtual":"In-person"}</span></div> },
  { key: "fee",          header: "Fee",            align: "right", cell: r => <span className="text-sm tabular-nums">${r.consultationFee}</span> },
  { key: "status",       header: "Status",         align: "right", cell: r => <Badge variant={STATUS_VARIANT[r.status]} dot>{r.status}</Badge> },
];

export default function ClinicAdminAppointmentsPage() {
  const [filter, setFilter] = useState("ALL");
  const filtered = filter === "ALL" ? APPOINTMENTS : APPOINTMENTS.filter(a => a.status === filter);
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-fg)]">Appointments</h1>
        <p className="text-sm text-[var(--color-muted)] mt-0.5">All clinic appointments</p>
      </div>
      <div className="flex gap-2 flex-wrap">
        {["ALL","SCHEDULED","CONFIRMED","COMPLETED","NO_SHOW"].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className="rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all"
            style={{ background: filter===f?"var(--color-accent)":"var(--color-surface)", color: filter===f?"var(--color-accent-fg)":"var(--color-fg)", border: `1px solid ${filter===f?"var(--color-accent)":"color-mix(in srgb, var(--color-border) 55%, transparent)"}` }}>
            {f.replace("_"," ")}
          </button>
        ))}
      </div>
      <DataTable columns={columns} data={filtered} keyExtractor={r => r.id}
        searchPlaceholder="Search appointments…" defaultSort={{ key: "scheduledAt", dir: "desc" }} />
    </div>
  );
}
