"use client";

import { useEffect, useState } from "react";
import { Badge, DataTable, PageLoader, Button } from "@nexus/ui";
import type { Column } from "@nexus/ui";
import { apiFetch } from "@/lib/api";
import { Calendar, Video, MapPin } from "lucide-react";

interface Appointment {
  id: string; type: string; status: string; scheduledAt: string;
  durationMin: number; reasonForVisit?: string; isVirtual: boolean; consultationFee: number;
}

const STATUS_VARIANT: Record<string, any> = { SCHEDULED: "warning", CONFIRMED: "info", COMPLETED: "success", CANCELLED: "default", NO_SHOW: "danger" };
const TYPE_COLORS: Record<string, string>  = { CONSULTATION: "#0EA5E9", FOLLOW_UP: "#10b981", PROCEDURE: "#f59e0b", CHECKUP: "#a78bfa" };

export default function PatientAppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter]   = useState<string>("ALL");

  useEffect(() => {
    apiFetch<{ data: Appointment[] }>("/health/appointments")
      .then(r => setAppointments(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === "ALL" ? appointments : appointments.filter((a: Appointment) => a.status === filter);

  const columns: Column<Appointment>[] = [
    {
      key: "type", header: "Appointment",
      cell: r => (
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg shrink-0"
            style={{ background: `color-mix(in srgb, ${TYPE_COLORS[r.type]} 12%, transparent)` }}>
            <Calendar size={14} style={{ color: TYPE_COLORS[r.type] }} />
          </div>
          <div>
            <p className="text-sm font-medium text-[var(--color-fg)]">{r.type.replace("_"," ")}</p>
            {r.reasonForVisit && <p className="text-[10px] text-[var(--color-muted)]">{r.reasonForVisit}</p>}
          </div>
        </div>
      ),
    },
    { key: "date", header: "Date & Time", sortKey: "scheduledAt",
      cell: r => <div><p className="text-sm text-[var(--color-fg)]">{new Date(r.scheduledAt).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})}</p><p className="text-[10px] text-[var(--color-muted)] tabular-nums">{new Date(r.scheduledAt).toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"})}</p></div> },
    { key: "duration", header: "Duration",
      cell: r => <span className="text-sm text-[var(--color-muted)] tabular-nums">{r.durationMin} min</span> },
    { key: "mode", header: "Mode",
      cell: r => (
        <div className="flex items-center gap-1.5">
          {r.isVirtual ? <Video size={13} style={{ color: "#0EA5E9" }} /> : <MapPin size={13} style={{ color: "var(--color-muted)" }} />}
          <span className="text-sm">{r.isVirtual ? "Virtual" : "In-person"}</span>
        </div>
      ),
    },
    { key: "fee", header: "Fee", align: "right",
      cell: r => <span className="text-sm tabular-nums text-[var(--color-fg)]">${r.consultationFee}</span> },
    { key: "status", header: "Status", align: "right",
      cell: r => <Badge variant={STATUS_VARIANT[r.status]} dot>{r.status}</Badge> },
  ];

  const FILTERS = ["ALL","SCHEDULED","CONFIRMED","COMPLETED","CANCELLED"];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-fg)]">My Appointments</h1>
          <p className="text-sm text-[var(--color-muted)] mt-0.5">Book and manage your healthcare appointments</p>
        </div>
        <Button size="sm">+ Book Appointment</Button>
      </div>

      <div className="flex gap-2 flex-wrap">
        {FILTERS.map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className="rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all"
            style={{ background: filter===f ? "var(--color-accent)" : "var(--color-surface)", color: filter===f ? "var(--color-accent-fg)" : "var(--color-fg)", border: `1px solid ${filter===f ? "var(--color-accent)" : "color-mix(in srgb, var(--color-border) 55%, transparent)"}` }}>
            {f.replace("_"," ")}
          </button>
        ))}
      </div>

      {loading ? <PageLoader /> : (
        <DataTable columns={columns} data={filtered} keyExtractor={r => r.id}
          searchPlaceholder="Search appointments…" defaultSort={{ key: "scheduledAt", dir: "desc" }}
          emptyState="No appointments found" />
      )}
    </div>
  );
}
