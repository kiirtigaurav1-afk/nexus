"use client";

import { useEffect, useState } from "react";
import { StatCard, Card, CardHeader, CardTitle, Badge, Button, DataTable, PageLoader } from "@nexus/ui";
import type { Column } from "@nexus/ui";
import { apiFetch } from "@/lib/api";
import { useAuthStore } from "@nexus/auth";
import { useRouter } from "next/navigation";
import { Calendar, Activity, ClipboardList, Stethoscope } from "lucide-react";

interface Appointment {
  id: string; type: string; status: string; scheduledAt: string;
  durationMin: number; reasonForVisit?: string; isVirtual: boolean; consultationFee: number;
}

const STATUS_VARIANT: Record<string, any> = { SCHEDULED: "warning", CONFIRMED: "info", COMPLETED: "success", CANCELLED: "default", NO_SHOW: "danger" };
const TYPE_COLORS: Record<string, string> = { CONSULTATION: "#0EA5E9", FOLLOW_UP: "#10b981", PROCEDURE: "#f59e0b", CHECKUP: "#a78bfa" };

const VITALS = [
  { label: "Blood Pressure", value: "118/76", unit: "mmHg", trend: "normal" },
  { label: "Heart Rate",     value: "72",     unit: "bpm",  trend: "normal" },
  { label: "O₂ Saturation",  value: "99",     unit: "%",    trend: "normal" },
  { label: "Weight",         value: "68.5",   unit: "kg",   trend: "stable" },
];

const PRESCRIPTIONS = [
  { name: "Metformin 500mg",  condition: "Type 2 Diabetes",  doctor: "Dr. Chen",       status: "ACTIVE"   },
  { name: "Lisinopril 10mg",  condition: "Hypertension",     doctor: "Dr. Rodriguez",  status: "ACTIVE"   },
  { name: "Vitamin D3 2000IU",condition: "Supplement",       doctor: "Dr. Chen",       status: "ACTIVE"   },
];

export default function PatientDashboard() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const { firstName } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    apiFetch<{ data: Appointment[] }>("/health/appointments")
      .then(r => setAppointments(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const upcoming  = appointments.filter((a: Appointment) => ["SCHEDULED","CONFIRMED"].includes(a.status));
  const completed = appointments.filter((a: Appointment) => a.status === "COMPLETED");
  const nextAppt  = [...upcoming].sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime())[0];

  const columns: Column<Appointment>[] = [
    { key: "type",    header: "Type",    cell: r => <span className="text-[11px] font-semibold rounded-full px-2 py-0.5" style={{ background: `color-mix(in srgb, ${TYPE_COLORS[r.type]} 12%, transparent)`, color: TYPE_COLORS[r.type] }}>{r.type.replace("_", " ")}</span> },
    { key: "date",    header: "Date",    cell: r => <span className="text-sm text-[var(--color-muted)]">{new Date(r.scheduledAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span> },
    { key: "time",    header: "Time",    cell: r => <span className="text-sm tabular-nums">{new Date(r.scheduledAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}</span> },
    { key: "mode",    header: "Mode",    cell: r => <Badge variant={r.isVirtual ? "info" : "default"}>{r.isVirtual ? "Virtual" : "In-person"}</Badge> },
    { key: "status",  header: "Status",  align: "right", cell: r => <Badge variant={STATUS_VARIANT[r.status]} dot>{r.status}</Badge> },
  ];

  if (loading) return <PageLoader />;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <p className="text-sm text-[var(--color-muted)]">{new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</p>
          <h1 className="text-2xl font-bold text-[var(--color-fg)] mt-0.5">Hello, {firstName ?? "there"} 👋</h1>
        </div>
        <Button size="sm" onClick={() => router.push("/patient/appointments")}>Book Appointment</Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <StatCard label="Upcoming"  value={upcoming.length}  icon={<Calendar    size={15} />} delta="Appointments scheduled" deltaPositive={upcoming.length > 0} />
        <StatCard label="Completed" value={completed.length} icon={<Stethoscope size={15} />} delta="This year" deltaPositive />
        <StatCard label="Active Rx" value={PRESCRIPTIONS.length} icon={<ClipboardList size={15} />} delta="Prescriptions" deltaPositive />
        <StatCard label="Last Visit" value={completed.length > 0 ? new Date(completed[0]!.scheduledAt).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "—"} icon={<Activity size={15} />} delta="Most recent" deltaPositive={completed.length > 0} />
      </div>

      {nextAppt && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Next Appointment</CardTitle>
              <Badge variant={STATUS_VARIANT[nextAppt.status]} dot>{nextAppt.status}</Badge>
            </div>
          </CardHeader>
          <div className="mt-3 flex items-end justify-between flex-wrap gap-4">
            <div>
              <p className="text-xs text-[var(--color-muted)] uppercase tracking-wide">{nextAppt.type.replace("_"," ")}</p>
              <p className="text-2xl font-bold text-[var(--color-fg)] mt-0.5">
                {new Date(nextAppt.scheduledAt).toLocaleDateString("en-US", { weekday: "short", month: "long", day: "numeric" })}
              </p>
              <p className="text-sm text-[var(--color-muted)]">
                {new Date(nextAppt.scheduledAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })} · {nextAppt.durationMin} min · {nextAppt.isVirtual ? "Virtual" : "In-person"}
              </p>
            </div>
            <Button size="sm" variant={nextAppt.isVirtual ? "primary" : "ghost"}>
              {nextAppt.isVirtual ? "Join Video Call" : "Get Directions"}
            </Button>
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        <Card className="lg:col-span-3 flex flex-col gap-3">
          <CardHeader><CardTitle>Recent Vitals</CardTitle></CardHeader>
          <div className="grid grid-cols-2 gap-3">
            {VITALS.map(v => (
              <div key={v.label} className="rounded-xl p-3" style={{ background: "color-mix(in srgb, var(--color-accent) 5%, transparent)" }}>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-[var(--color-muted)]">{v.label}</p>
                <div className="mt-1 flex items-baseline gap-1">
                  <span className="text-xl font-bold text-[var(--color-fg)] tabular-nums">{v.value}</span>
                  <span className="text-xs text-[var(--color-muted)]">{v.unit}</span>
                </div>
                <span className="mt-1 inline-flex text-[10px] font-medium" style={{ color: v.trend === "normal" ? "#34d399" : "var(--color-muted)" }}>
                  ● {v.trend}
                </span>
              </div>
            ))}
          </div>
          <Button size="sm" variant="ghost" className="mt-auto" onClick={() => router.push("/patient/vitals")}>View All Vitals →</Button>
        </Card>

        <Card className="lg:col-span-2 flex flex-col gap-3">
          <CardHeader><CardTitle>Active Prescriptions</CardTitle></CardHeader>
          <div className="flex flex-col gap-2.5">
            {PRESCRIPTIONS.map(rx => (
              <div key={rx.name} className="flex items-center gap-3 rounded-xl p-3" style={{ background: "var(--color-bg)" }}>
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg" style={{ background: "color-mix(in srgb, var(--color-accent) 12%, transparent)", color: "var(--color-accent)" }}>
                  <ClipboardList size={14} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-[var(--color-fg)] truncate">{rx.name}</p>
                  <p className="text-[10px] text-[var(--color-muted)]">{rx.condition} · {rx.doctor}</p>
                </div>
                <Badge variant="success" dot>Active</Badge>
              </div>
            ))}
          </div>
          <Button size="sm" variant="ghost" className="mt-auto" onClick={() => router.push("/patient/prescriptions")}>View All →</Button>
        </Card>
      </div>

      <Card noPad>
        <CardHeader className="px-5 pt-5 pb-0">
          <div className="flex items-center justify-between">
            <CardTitle>My Appointments</CardTitle>
            <a href="/patient/appointments" className="text-xs text-[var(--color-accent)] hover:underline">View all →</a>
          </div>
        </CardHeader>
        <div className="mt-3">
          {appointments.length === 0
            ? <div className="px-5 pb-5"><p className="text-sm text-[var(--color-muted)]">No appointments yet.</p><Button size="sm" className="mt-3" onClick={() => router.push("/patient/appointments")}>Book Now</Button></div>
            : <DataTable columns={columns} data={appointments.slice(0,5)} keyExtractor={r => r.id} searchable={false} />
          }
        </div>
      </Card>
    </div>
  );
}
