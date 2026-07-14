"use client";

import { useState } from "react";
import { Badge, DataTable } from "@nexus/ui";
import type { Column } from "@nexus/ui";
import { Video, MapPin } from "lucide-react";

interface Appt { id: string; patient: string; type: string; status: string; scheduledAt: string; durationMin: number; isVirtual: boolean; reasonForVisit: string; consultationFee: number }

const APPOINTMENTS: Appt[] = [
  { id: "A-01", patient: "Emily Carter",    type: "CONSULTATION", status: "CONFIRMED",  scheduledAt: "2026-07-10T09:00:00Z", durationMin: 30, isVirtual: false, reasonForVisit: "Annual checkup",    consultationFee: 150 },
  { id: "A-02", patient: "Marcus Williams", type: "FOLLOW_UP",    status: "CONFIRMED",  scheduledAt: "2026-07-10T10:30:00Z", durationMin: 20, isVirtual: false, reasonForVisit: "Diabetes review",   consultationFee: 100 },
  { id: "A-03", patient: "Priya Patel",     type: "CHECKUP",      status: "SCHEDULED",  scheduledAt: "2026-07-10T11:00:00Z", durationMin: 30, isVirtual: true,  reasonForVisit: "General checkup",   consultationFee: 120 },
  { id: "A-04", patient: "Noah Robinson",   type: "CONSULTATION", status: "CONFIRMED",  scheduledAt: "2026-07-10T14:00:00Z", durationMin: 30, isVirtual: false, reasonForVisit: "Chest pain",        consultationFee: 150 },
  { id: "A-05", patient: "Olivia Bennett",  type: "PROCEDURE",    status: "CONFIRMED",  scheduledAt: "2026-07-10T15:30:00Z", durationMin: 60, isVirtual: false, reasonForVisit: "Minor procedure",   consultationFee: 400 },
  { id: "A-06", patient: "Ethan Hughes",    type: "CHECKUP",      status: "SCHEDULED",  scheduledAt: "2026-07-15T09:00:00Z", durationMin: 30, isVirtual: true,  reasonForVisit: "Annual physical",   consultationFee: 120 },
  { id: "A-07", patient: "Ava Foster",      type: "FOLLOW_UP",    status: "CONFIRMED",  scheduledAt: "2026-07-14T14:00:00Z", durationMin: 20, isVirtual: false, reasonForVisit: "Shoulder follow-up",consultationFee: 100 },
  { id: "A-08", patient: "Liam Walker",     type: "CONSULTATION", status: "COMPLETED",  scheduledAt: "2026-07-03T10:00:00Z", durationMin: 30, isVirtual: false, reasonForVisit: "Back pain",         consultationFee: 150 },
  { id: "A-09", patient: "Sophia Adams",    type: "PROCEDURE",    status: "COMPLETED",  scheduledAt: "2026-06-28T11:00:00Z", durationMin: 45, isVirtual: false, reasonForVisit: "Biopsy",            consultationFee: 350 },
  { id: "A-10", patient: "Demo Patient",    type: "CHECKUP",      status: "COMPLETED",  scheduledAt: "2026-06-28T15:00:00Z", durationMin: 45, isVirtual: false, reasonForVisit: "Annual checkup",    consultationFee: 200 },
];

const STATUS_VARIANT: Record<string, any> = { SCHEDULED: "warning", CONFIRMED: "info", COMPLETED: "success", CANCELLED: "default", NO_SHOW: "danger" };
const TYPE_COLORS: Record<string, string>  = { CONSULTATION: "#0EA5E9", FOLLOW_UP: "#10b981", PROCEDURE: "#f59e0b", CHECKUP: "#a78bfa" };

const columns: Column<Appt>[] = [
  { key: "patient",  header: "Patient",    cell: r => <span className="text-sm font-medium text-[var(--color-fg)]">{r.patient}</span> },
  { key: "type",     header: "Type",       cell: r => <span className="text-xs font-semibold rounded-full px-2 py-0.5" style={{ background: `color-mix(in srgb, ${TYPE_COLORS[r.type]} 12%, transparent)`, color: TYPE_COLORS[r.type] }}>{r.type.replace("_"," ")}</span> },
  { key: "reason",   header: "Reason",     cell: r => <span className="text-sm text-[var(--color-muted)] truncate max-w-[160px] inline-block">{r.reasonForVisit}</span> },
  { key: "date",     header: "Date",       sortKey: "scheduledAt", cell: r => <span className="text-sm tabular-nums text-[var(--color-muted)]">{new Date(r.scheduledAt).toLocaleDateString("en-US",{month:"short",day:"numeric"})}</span> },
  { key: "time",     header: "Time",       cell: r => <span className="text-sm tabular-nums">{new Date(r.scheduledAt).toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"})}</span> },
  { key: "mode",     header: "Mode",       cell: r => <div className="flex items-center gap-1.5">{r.isVirtual ? <Video size={13} style={{ color: "#0EA5E9" }} /> : <MapPin size={13} style={{ color: "var(--color-muted)" }} />}<span className="text-sm">{r.isVirtual?"Virtual":"In-person"}</span></div> },
  { key: "fee",      header: "Fee",        align: "right", cell: r => <span className="text-sm tabular-nums">${r.consultationFee}</span> },
  { key: "status",   header: "Status",     align: "right", cell: r => <Badge variant={STATUS_VARIANT[r.status]} dot>{r.status}</Badge> },
];

export default function PractitionerAppointmentsPage() {
  const [filter, setFilter] = useState("ALL");
  const filtered = filter === "ALL" ? APPOINTMENTS : APPOINTMENTS.filter(a => a.status === filter);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-fg)]">Appointments</h1>
        <p className="text-sm text-[var(--color-muted)] mt-0.5">Your full appointment schedule</p>
      </div>
      <div className="flex gap-2 flex-wrap">
        {["ALL","SCHEDULED","CONFIRMED","COMPLETED","CANCELLED"].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className="rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all"
            style={{ background: filter===f?"var(--color-accent)":"var(--color-surface)", color: filter===f?"var(--color-accent-fg)":"var(--color-fg)", border: `1px solid ${filter===f?"var(--color-accent)":"color-mix(in srgb, var(--color-border) 55%, transparent)"}` }}>
            {f}
          </button>
        ))}
      </div>
      <DataTable columns={columns} data={filtered} keyExtractor={r => r.id} searchPlaceholder="Search patients…" defaultSort={{ key: "scheduledAt", dir: "asc" }} />
    </div>
  );
}
