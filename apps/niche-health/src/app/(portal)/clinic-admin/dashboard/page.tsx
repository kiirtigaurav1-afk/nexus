"use client";

import { StatCard, Card, CardHeader, CardTitle, Badge, DataTable } from "@nexus/ui";
import type { Column } from "@nexus/ui";
import { Users, Calendar, Stethoscope, TrendingUp, AlertCircle } from "lucide-react";

const MONTHLY = [
  { month: "Jan", revenue: 18400, appts: 142 }, { month: "Feb", revenue: 19800, appts: 156 },
  { month: "Mar", revenue: 21200, appts: 168 }, { month: "Apr", revenue: 20100, appts: 160 },
  { month: "May", revenue: 22500, appts: 178 }, { month: "Jun", revenue: 24800, appts: 198 },
];

const PRACTITIONERS = [
  { id: "PR-01", name: "Dr. Sarah Chen",      specialty: "Cardiology",       appts: 48, revenue: "$6,200", rating: 4.9, status: "ACTIVE" },
  { id: "PR-02", name: "Dr. Michael Rodriguez",specialty: "Internal Medicine",appts: 42, revenue: "$5,800", rating: 4.8, status: "ACTIVE" },
  { id: "PR-03", name: "Dr. James Park",      specialty: "Orthopedics",      appts: 38, revenue: "$8,100", rating: 4.7, status: "ACTIVE" },
  { id: "PR-04", name: "Dr. Rachel Torres",   specialty: "Pediatrics",        appts: 55, revenue: "$4,700", rating: 4.9, status: "ACTIVE" },
  { id: "PR-05", name: "Dr. Demo Practitioner",specialty:"General Practice",  appts: 15, revenue: "$2,000", rating: 4.5, status: "ACTIVE" },
];

type PrRow = typeof PRACTITIONERS[0];
const prColumns: Column<PrRow>[] = [
  { key: "name",     header: "Practitioner", cell: r => <div className="flex items-center gap-3"><div className="flex h-8 w-8 items-center justify-center rounded-xl text-xs font-black" style={{ background: "color-mix(in srgb, var(--color-accent) 14%, transparent)", color: "var(--color-accent)" }}>{r.name.split(" ").filter((_,i)=>i>0).map(w=>w[0]).join("").slice(0,2)}</div><div><p className="text-sm font-medium text-[var(--color-fg)]">{r.name}</p><p className="text-[10px] text-[var(--color-muted)]">{r.specialty}</p></div></div> },
  { key: "appts",    header: "Appts",      align: "right", cell: r => <span className="text-sm tabular-nums">{r.appts}</span> },
  { key: "revenue",  header: "Revenue",    align: "right", cell: r => <span className="text-sm tabular-nums font-semibold text-[var(--color-fg)]">{r.revenue}</span> },
  { key: "rating",   header: "Rating",     align: "right", cell: r => <span className="text-sm">⭐ {r.rating}</span> },
  { key: "status",   header: "Status",     align: "right", cell: r => <Badge variant="success" dot>{r.status}</Badge> },
];

const maxRevenue = Math.max(...MONTHLY.map(m => m.revenue));

export default function ClinicAdminDashboard() {
  const thisMonth = MONTHLY[MONTHLY.length - 1]!;
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-fg)]">Clinic Dashboard</h1>
        <p className="text-sm text-[var(--color-muted)] mt-0.5">Green Valley Medical Center — July 2026</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Monthly Revenue"   value={`$${(thisMonth.revenue/1000).toFixed(1)}K`} icon={<TrendingUp  size={15}/>} delta="+10.2% vs May" deltaPositive />
        <StatCard label="Appointments"      value={thisMonth.appts}  icon={<Calendar    size={15}/>} delta="This month"      deltaPositive />
        <StatCard label="Practitioners"     value={PRACTITIONERS.length} icon={<Stethoscope size={15}/>} delta="Active staff"  deltaPositive />
        <StatCard label="Patient Capacity"  value="82%"              icon={<Users       size={15}/>} delta="Of monthly slots" deltaPositive />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-5">
        <Card className="xl:col-span-3 flex flex-col gap-4">
          <CardHeader><CardTitle>Monthly Revenue ($)</CardTitle></CardHeader>
          <div className="flex items-end gap-2 flex-1" style={{ minHeight: 96 }}>
            {MONTHLY.map(m => (
              <div key={m.month} className="flex flex-1 flex-col items-center gap-1">
                <span className="text-[10px] tabular-nums" style={{ color: "var(--color-accent)" }}>${(m.revenue/1000).toFixed(0)}K</span>
                <div className="w-full rounded-t" style={{ height: `${(m.revenue / maxRevenue) * 88}px`, background: "var(--color-accent)", opacity: 0.4 + (m.revenue / maxRevenue) * 0.6 }} />
                <span className="text-[10px] text-[var(--color-muted)]">{m.month}</span>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-[var(--color-muted)]">Revenue by month — YTD 2026</p>
        </Card>

        <Card className="xl:col-span-2 flex flex-col gap-3">
          <CardHeader><CardTitle>Alerts</CardTitle></CardHeader>
          {[
            { msg: "Blue Star patient — missed 2 consecutive appointments", color: "#f59e0b" },
            { msg: "Dr. Park's Friday slots are fully booked", color: "#0EA5E9" },
            { msg: "Lab result pending review for 3 patients", color: "#f87171" },
          ].map((a, i) => (
            <div key={i} className="flex items-start gap-2.5 rounded-xl p-3" style={{ background: `color-mix(in srgb, ${a.color} 8%, transparent)` }}>
              <AlertCircle size={15} style={{ color: a.color, flexShrink: 0, marginTop: 1 }} />
              <p className="text-xs text-[var(--color-fg)]">{a.msg}</p>
            </div>
          ))}
        </Card>
      </div>

      <Card noPad>
        <CardHeader className="px-5 pt-5 pb-0"><CardTitle>Practitioner Performance</CardTitle></CardHeader>
        <div className="mt-3">
          <DataTable columns={prColumns} data={PRACTITIONERS} keyExtractor={r => r.id} searchable={false} />
        </div>
      </Card>
    </div>
  );
}
