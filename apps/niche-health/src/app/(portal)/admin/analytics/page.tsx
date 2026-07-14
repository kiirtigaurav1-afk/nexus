"use client";

import { StatCard, Card, CardHeader, CardTitle } from "@nexus/ui";
import { TrendingUp, Users, Building2, Activity } from "lucide-react";

const GROWTH = [
  { month: "Jan", clinics: 4,  practitioners: 28, patients: 820,  revenue: 98000  },
  { month: "Feb", clinics: 4,  practitioners: 31, patients: 940,  revenue: 112000 },
  { month: "Mar", clinics: 5,  practitioners: 35, patients: 1050, revenue: 128000 },
  { month: "Apr", clinics: 5,  practitioners: 38, patients: 1120, revenue: 119000 },
  { month: "May", clinics: 6,  practitioners: 42, patients: 1180, revenue: 135000 },
  { month: "Jun", clinics: 6,  practitioners: 47, patients: 1240, revenue: 152000 },
];

const PLAN_DIST = [
  { plan: "Enterprise",   clinics: 2, color: "#a78bfa", pct: 33 },
  { plan: "Professional", clinics: 2, color: "#0EA5E9", pct: 33 },
  { plan: "Starter",      clinics: 2, color: "#10b981", pct: 33 },
];

const TOP_CLINICS = [
  { name: "Redwood Health Partners", patients: 1240, revenue: "$58,200", growth: "+12%" },
  { name: "Bay Area Health Center",  patients: 892,  revenue: "$38,400", growth: "+8%"  },
  { name: "Pacific Coast Medical",   patients: 411,  revenue: "$19,600", growth: "+15%" },
  { name: "Green Valley Medical",    patients: 523,  revenue: "$24,800", growth: "+10%" },
  { name: "Sunrise Family Clinic",   patients: 248,  revenue: "$12,100", growth: "+5%"  },
];

const last   = GROWTH[GROWTH.length - 1]!;
const prev   = GROWTH[GROWTH.length - 2]!;
const maxRev = Math.max(...GROWTH.map(m => m.revenue));
const maxPat = Math.max(...GROWTH.map(m => m.patients));

export default function AdminAnalyticsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-fg)]">Analytics</h1>
        <p className="text-sm text-[var(--color-muted)] mt-0.5">Platform growth and performance — YTD 2026</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="MRR"           value={`$${(last.revenue/1000).toFixed(0)}K`}
          icon={<TrendingUp size={15}/>} delta={`+${(((last.revenue-prev.revenue)/prev.revenue)*100).toFixed(1)}% MoM`} deltaPositive />
        <StatCard label="Total Patients"value={last.patients.toLocaleString()}
          icon={<Users size={15}/>}     delta={`+${last.patients - prev.patients} this month`} deltaPositive />
        <StatCard label="Practitioners" value={last.practitioners}
          icon={<Activity size={15}/>}  delta={`+${last.practitioners - prev.practitioners} this month`} deltaPositive />
        <StatCard label="Active Clinics"value={last.clinics}
          icon={<Building2 size={15}/>} delta="Across 3 states" deltaPositive />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-5">
        <Card className="xl:col-span-3 flex flex-col gap-4">
          <CardHeader><CardTitle>Revenue Growth ($)</CardTitle></CardHeader>
          <div className="flex items-end gap-2" style={{ height: 100 }}>
            {GROWTH.map(m => (
              <div key={m.month} className="flex flex-1 flex-col items-center gap-1">
                <span className="text-[10px] tabular-nums" style={{ color: "var(--color-accent)" }}>${(m.revenue/1000).toFixed(0)}K</span>
                <div className="w-full rounded-t"
                  style={{ height: `${(m.revenue/maxRev)*88}px`, background: "var(--color-accent)", opacity: 0.3+(m.revenue/maxRev)*0.7 }} />
                <span className="text-[10px] text-[var(--color-muted)]">{m.month}</span>
              </div>
            ))}
          </div>

          <div className="mt-1">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-[var(--color-muted)] mb-2">Patient Growth</p>
            <div className="flex items-end gap-2" style={{ height: 60 }}>
              {GROWTH.map(m => (
                <div key={m.month} className="flex flex-1 flex-col items-center gap-1">
                  <div className="w-full rounded-t"
                    style={{ height: `${(m.patients/maxPat)*52}px`, background: "#10b981", opacity: 0.35+(m.patients/maxPat)*0.65 }} />
                  <span className="text-[10px] text-[var(--color-muted)]">{m.month}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card className="xl:col-span-2 flex flex-col gap-4">
          <CardHeader><CardTitle>Plan Distribution</CardTitle></CardHeader>
          <div className="flex flex-col gap-3 mt-1">
            {PLAN_DIST.map(p => (
              <div key={p.plan}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-[var(--color-fg)]">{p.plan}</span>
                  <span className="text-sm tabular-nums text-[var(--color-muted)]">{p.clinics} clinics</span>
                </div>
                <div className="h-2 rounded-full overflow-hidden" style={{ background: "color-mix(in srgb, var(--color-border) 45%, transparent)" }}>
                  <div className="h-full rounded-full" style={{ width: `${p.pct}%`, background: p.color }} />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-auto pt-3 border-t" style={{ borderColor: "color-mix(in srgb, var(--color-border) 45%, transparent)" }}>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-[var(--color-muted)] mb-2">Growth Milestones</p>
            {[
              { label: "1,000 patients",    date: "Mar 2026", done: true  },
              { label: "6 active clinics",  date: "May 2026", done: true  },
              { label: "$150K MRR",         date: "Jun 2026", done: true  },
              { label: "50 practitioners",  date: "Sep 2026", done: false },
            ].map(m => (
              <div key={m.label} className="flex items-center justify-between py-1.5">
                <div className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: m.done ? "#10b981" : "var(--color-border)" }} />
                  <span className="text-xs text-[var(--color-fg)]">{m.label}</span>
                </div>
                <span className="text-[10px] tabular-nums" style={{ color: m.done ? "#10b981" : "var(--color-muted)" }}>{m.date}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Top Clinics by Revenue</CardTitle></CardHeader>
        <div className="flex flex-col gap-2.5 mt-3">
          {TOP_CLINICS.map((c, i) => (
            <div key={c.name} className="flex items-center gap-4 rounded-xl p-3"
              style={{ background: "var(--color-bg)" }}>
              <span className="text-sm font-black tabular-nums w-5 text-center shrink-0" style={{ color: i < 3 ? "var(--color-accent)" : "var(--color-muted)" }}>
                {i + 1}
              </span>
              <p className="flex-1 text-sm font-medium text-[var(--color-fg)] truncate">{c.name}</p>
              <span className="text-xs tabular-nums text-[var(--color-muted)] shrink-0">{c.patients.toLocaleString()} patients</span>
              <span className="text-sm font-semibold tabular-nums text-[var(--color-fg)] shrink-0">{c.revenue}</span>
              <span className="text-xs font-semibold shrink-0" style={{ color: "#10b981" }}>{c.growth}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
