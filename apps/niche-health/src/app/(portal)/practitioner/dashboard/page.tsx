"use client";

import { Card, CardHeader, CardTitle, StatCard, Badge, DataTable } from "@nexus/ui";
import type { Column } from "@nexus/ui";
import { useAuthStore } from "@nexus/auth";
import { Calendar, Users, ClipboardList, TrendingUp, Video, MapPin } from "lucide-react";

const TODAY = [
  { id: "1", time: "9:00 AM",  patient: "Emily Carter",   type: "CONSULTATION", status: "CONFIRMED", isVirtual: false, duration: 30 },
  { id: "2", time: "10:30 AM", patient: "Marcus Williams",type: "FOLLOW_UP",    status: "CONFIRMED", isVirtual: false, duration: 20 },
  { id: "3", time: "11:00 AM", patient: "Priya Patel",    type: "CHECKUP",      status: "SCHEDULED", isVirtual: true,  duration: 30 },
  { id: "4", time: "2:00 PM",  patient: "Noah Robinson",  type: "CONSULTATION", status: "CONFIRMED", isVirtual: false, duration: 30 },
  { id: "5", time: "3:30 PM",  patient: "Olivia Bennett", type: "PROCEDURE",    status: "CONFIRMED", isVirtual: false, duration: 60 },
];

const RECENT_PATIENTS = [
  { id: "P-01", name: "Emily Carter",   lastVisit: "Jul 10, 2026", condition: "Annual checkup",   nextVisit: "Jan 10, 2027" },
  { id: "P-02", name: "Marcus Williams",lastVisit: "Jun 28, 2026", condition: "Type 2 Diabetes",  nextVisit: "Sep 28, 2026" },
  { id: "P-03", name: "Priya Patel",    lastVisit: "Jun 22, 2026", condition: "Post-surgery",     nextVisit: "Jul 22, 2026" },
  { id: "P-04", name: "Noah Robinson",  lastVisit: "Jun 15, 2026", condition: "Hypertension",     nextVisit: "Sep 15, 2026" },
  { id: "P-05", name: "Olivia Bennett", lastVisit: "Jun 08, 2026", condition: "Biopsy follow-up", nextVisit: "Jul 08, 2026" },
];

const STATUS_VARIANT: Record<string, any> = { SCHEDULED: "warning", CONFIRMED: "info", COMPLETED: "success", CANCELLED: "default" };
type TodayRow = typeof TODAY[0];

const todayColumns: Column<TodayRow>[] = [
  { key: "time",    header: "Time",    cell: r => <span className="text-sm font-semibold tabular-nums text-[var(--color-fg)]">{r.time}</span> },
  { key: "patient", header: "Patient", cell: r => <span className="text-sm font-medium text-[var(--color-fg)]">{r.patient}</span> },
  { key: "type",    header: "Type",    cell: r => <span className="text-xs rounded-full px-2 py-0.5 font-medium" style={{ background: "color-mix(in srgb, var(--color-accent) 10%, transparent)", color: "var(--color-accent)" }}>{r.type.replace("_"," ")}</span> },
  { key: "mode",    header: "Mode",    cell: r => <div className="flex items-center gap-1.5">{r.isVirtual ? <Video size={13} style={{ color: "#0EA5E9" }} /> : <MapPin size={13} style={{ color: "var(--color-muted)" }} />}<span className="text-sm">{r.isVirtual?"Virtual":"In-person"}</span></div> },
  { key: "duration",header: "Min",     cell: r => <span className="text-sm tabular-nums text-[var(--color-muted)]">{r.duration}</span> },
  { key: "status",  header: "Status",  align: "right", cell: r => <Badge variant={STATUS_VARIANT[r.status]} dot>{r.status}</Badge> },
];

export default function PractitionerDashboard() {
  const { firstName } = useAuthStore();
  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-sm text-[var(--color-muted)]">{new Date().toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"})}</p>
        <h1 className="text-2xl font-bold text-[var(--color-fg)] mt-0.5">Good morning, {firstName ? `Dr. ${firstName}` : "Doctor"}</h1>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Today's Patients" value={TODAY.length}   icon={<Calendar     size={15} />} delta="Appointments scheduled" deltaPositive />
        <StatCard label="Total Patients"   value={248}            icon={<Users        size={15} />} delta="+12 this month"         deltaPositive />
        <StatCard label="Rx Written"       value={34}             icon={<ClipboardList size={15}/>} delta="This month"             deltaPositive />
        <StatCard label="Monthly Revenue"  value="$18,400"        icon={<TrendingUp   size={15} />} delta="+8% vs last month"      deltaPositive />
      </div>

      <Card noPad>
        <CardHeader className="px-5 pt-5 pb-0">
          <div className="flex items-center justify-between">
            <CardTitle>Today's Schedule</CardTitle>
            <span className="text-xs text-[var(--color-muted)]">July 10, 2026</span>
          </div>
        </CardHeader>
        <div className="mt-3">
          <DataTable columns={todayColumns} data={TODAY} keyExtractor={r => r.id} searchable={false} />
        </div>
      </Card>

      <Card>
        <CardHeader><CardTitle>Recent Patients</CardTitle></CardHeader>
        <div className="flex flex-col gap-2.5 mt-3">
          {RECENT_PATIENTS.map(p => (
            <div key={p.id} className="flex items-center gap-4 rounded-xl p-3" style={{ background: "var(--color-bg)" }}>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl text-xs font-black shrink-0"
                style={{ background: "color-mix(in srgb, var(--color-accent) 14%, transparent)", color: "var(--color-accent)" }}>
                {p.name.split(" ").map(w=>w[0]).join("").slice(0,2)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[var(--color-fg)]">{p.name}</p>
                <p className="text-[10px] text-[var(--color-muted)]">{p.condition}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-[10px] text-[var(--color-muted)]">Last visit</p>
                <p className="text-xs tabular-nums text-[var(--color-fg)]">{p.lastVisit}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-[10px] text-[var(--color-muted)]">Next visit</p>
                <p className="text-xs tabular-nums text-[var(--color-accent)]">{p.nextVisit}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
