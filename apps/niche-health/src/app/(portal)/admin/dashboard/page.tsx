"use client";

import { StatCard, Card, CardHeader, CardTitle, Badge, DataTable } from "@nexus/ui";
import type { Column } from "@nexus/ui";
import { Building2, Users, Calendar, TrendingUp } from "lucide-react";

const CLINICS = [
  { id: "C-01", name: "Green Valley Medical",     location: "San Francisco, CA",  practitioners: 5,  patients: 523, revenue: "$24,800", plan: "Professional", status: "ACTIVE" },
  { id: "C-02", name: "Bay Area Health Center",   location: "Oakland, CA",         practitioners: 8,  patients: 892, revenue: "$38,400", plan: "Enterprise",   status: "ACTIVE" },
  { id: "C-03", name: "Sunrise Family Clinic",    location: "San Jose, CA",        practitioners: 3,  patients: 248, revenue: "$12,100", plan: "Starter",      status: "ACTIVE" },
  { id: "C-04", name: "Pacific Coast Medical",    location: "Santa Cruz, CA",      practitioners: 6,  patients: 411, revenue: "$19,600", plan: "Professional", status: "ACTIVE" },
  { id: "C-05", name: "Redwood Health Partners",  location: "Palo Alto, CA",       practitioners: 12, patients: 1240,revenue: "$58,200", plan: "Enterprise",   status: "ACTIVE" },
  { id: "C-06", name: "Harbor View Clinic",       location: "Monterey, CA",        practitioners: 4,  patients: 180, revenue: "$9,200",  plan: "Starter",      status: "INACTIVE" },
];

const MONTHLY = [
  { month: "Jan", rev: 98000 }, { month: "Feb", rev: 112000 }, { month: "Mar", rev: 128000 },
  { month: "Apr", rev: 119000 }, { month: "May", rev: 135000 }, { month: "Jun", rev: 152000 },
];
const maxRev = Math.max(...MONTHLY.map(m => m.rev));

type ClinicRow = typeof CLINICS[0];
const clinicColumns: Column<ClinicRow>[] = [
  { key: "name",         header: "Clinic",         cell: r => <div><p className="text-sm font-medium text-[var(--color-fg)]">{r.name}</p><p className="text-[10px] text-[var(--color-muted)]">{r.location}</p></div> },
  { key: "practitioners",header: "Practitioners",  align: "right", sortKey: "practitioners", cell: r => <span className="text-sm tabular-nums">{r.practitioners}</span> },
  { key: "patients",     header: "Patients",       align: "right", sortKey: "patients",      cell: r => <span className="text-sm tabular-nums">{r.patients.toLocaleString()}</span> },
  { key: "revenue",      header: "MTD Revenue",    align: "right", cell: r => <span className="text-sm tabular-nums font-semibold text-[var(--color-fg)]">{r.revenue}</span> },
  { key: "plan",         header: "Plan",           cell: r => <span className="text-xs rounded-full px-2 py-0.5 font-medium" style={{ background: "color-mix(in srgb, var(--color-accent) 10%, transparent)", color: "var(--color-accent)" }}>{r.plan}</span> },
  { key: "status",       header: "Status",         align: "right", cell: r => <Badge variant={r.status==="ACTIVE"?"success":"default"} dot>{r.status}</Badge> },
];

export default function AdminDashboard() {
  const totalRevenue = 152000;
  const totalPatients = CLINICS.reduce((s,c)=>s+c.patients, 0);
  const totalPractitioners = CLINICS.reduce((s,c)=>s+c.practitioners, 0);
  const activeClinics = CLINICS.filter(c=>c.status==="ACTIVE").length;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-fg)]">Platform Overview</h1>
        <p className="text-sm text-[var(--color-muted)] mt-0.5">Nexus Health — July 2026</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Active Clinics"   value={activeClinics}                     icon={<Building2  size={15}/>} delta="Of 6 total"      deltaPositive />
        <StatCard label="Practitioners"    value={totalPractitioners}               icon={<Users      size={15}/>} delta="Across all clinics" deltaPositive />
        <StatCard label="Total Patients"   value={totalPatients.toLocaleString()}    icon={<Calendar   size={15}/>} delta="Platform-wide"    deltaPositive />
        <StatCard label="MRR"              value={`$${(totalRevenue/1000).toFixed(0)}K`} icon={<TrendingUp size={15}/>} delta="+12.6% vs May" deltaPositive />
      </div>

      <Card className="flex flex-col gap-4">
        <CardHeader><CardTitle>Platform Revenue ($)</CardTitle></CardHeader>
        <div className="flex items-end gap-2" style={{ height: 96 }}>
          {MONTHLY.map(m => (
            <div key={m.month} className="flex flex-1 flex-col items-center gap-1">
              <span className="text-[10px] tabular-nums" style={{ color: "var(--color-accent)" }}>${(m.rev/1000).toFixed(0)}K</span>
              <div className="w-full rounded-t" style={{ height: `${(m.rev/maxRev)*80}px`, background: "var(--color-accent)", opacity: 0.4+(m.rev/maxRev)*0.6 }} />
              <span className="text-[10px] text-[var(--color-muted)]">{m.month}</span>
            </div>
          ))}
        </div>
        <p className="text-[11px] text-[var(--color-muted)]">Combined MRR across all clinics — YTD 2026</p>
      </Card>

      <DataTable columns={clinicColumns} data={CLINICS} keyExtractor={r => r.id}
        searchPlaceholder="Search clinics…" defaultSort={{ key: "patients", dir: "desc" }} />
    </div>
  );
}
