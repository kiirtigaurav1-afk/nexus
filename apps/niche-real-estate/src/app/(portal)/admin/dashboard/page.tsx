"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, Badge, DataTable, PageLoader } from "@nexus/ui";
import { apiFetch } from "@/lib/api";
import { useAuthStore } from "@nexus/auth";
import { Building2, TrendingUp, UserCheck, CheckCircle, Clock, DollarSign } from "lucide-react";
import type { Column } from "@nexus/ui";

interface Listing { id: string; title: string; address: string; type: string; price: number; status: string; agentId: string; createdAt: string }
interface Lead    { id: string; name: string; source: string; status: string; budget?: number; createdAt: string }
interface Stats   { total: number; active: number; underContract: number; sold: number; pending: number; totalRevenue: number }

const STATUS_VARIANT: Record<string, "warning" | "info" | "success" | "default" | "danger"> = {
  ACTIVE: "success", PENDING: "warning", UNDER_CONTRACT: "info", SOLD: "default", WITHDRAWN: "danger",
};
const LEAD_VARIANT: Record<string, "warning" | "info" | "success" | "default" | "danger"> = {
  NEW: "info", CONTACTED: "warning", TOURING: "info", OFFER_MADE: "warning", UNDER_CONTRACT: "info", CLOSED: "success", LOST: "danger",
};

const ACTIVITY = [
  { time: "5 min ago",  msg: "123 Oak St moved to Under Contract",              type: "info"    },
  { time: "22 min ago", msg: "New lead from Sarah M. — $850K budget",           type: "success" },
  { time: "1 hr ago",   msg: "450 Maple Ave listed by Agent Johnson",           type: "info"    },
  { time: "2 hr ago",   msg: "88 Birch Dr SOLD — $1.2M commission processed",   type: "success" },
  { time: "3 hr ago",   msg: "Lead #L-204 moved to Offer Made",                 type: "warn"    },
];

export default function AdminDashboard() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [leads,    setLeads]    = useState<Lead[]>([]);
  const [stats,    setStats]    = useState<Stats | null>(null);
  const [loading,  setLoading]  = useState(true);
  const { firstName } = useAuthStore();

  useEffect(() => {
    Promise.all([
      apiFetch<{ data: Listing[] }>("/real-estate/listings"),
      apiFetch<{ data: Lead[]    }>("/real-estate/leads"),
      apiFetch<{ data: Stats     }>("/real-estate/listings/stats"),
    ])
      .then(([l, ld, s]) => { setListings(l.data); setLeads(ld.data); setStats(s.data); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const kpis = [
    { label: "Total Listings",    value: stats?.total ?? 0,           sub: "All properties",          icon: Building2,  iconBg: "color-mix(in srgb, var(--color-accent) 14%, transparent)" },
    { label: "Active",            value: stats?.active ?? 0,          sub: "On market",               icon: CheckCircle, iconBg: "color-mix(in srgb, #34d399 14%, transparent)"            },
    { label: "Under Contract",    value: stats?.underContract ?? 0,   sub: "Pending close",           icon: Clock,      iconBg: "color-mix(in srgb, #60a5fa 14%, transparent)"            },
    { label: "Sold",              value: stats?.sold ?? 0,            sub: "YTD closed deals",        icon: TrendingUp, iconBg: "color-mix(in srgb, #f59e0b 14%, transparent)"            },
    { label: "Active Leads",      value: leads.filter(l => !["CLOSED","LOST"].includes(l.status)).length, sub: "In pipeline", icon: UserCheck, iconBg: "color-mix(in srgb, #a78bfa 14%, transparent)" },
    { label: "Commission MTD",    value: `$${((stats?.totalRevenue ?? 0) / 1000).toFixed(0)}K`,  sub: "Earned this month", icon: DollarSign, iconBg: "color-mix(in srgb, #34d399 14%, transparent)" },
  ];

  const listingCols: Column<Listing>[] = [
    { key: "title",   header: "Property", cell: r => <div><p className="font-medium text-[var(--color-fg)] text-sm truncate max-w-[180px]">{r.title}</p><p className="text-xs text-[var(--color-muted)]">{r.address}</p></div> },
    { key: "type",    header: "Type",   cell: r => <span className="text-xs text-[var(--color-muted)]">{r.type}</span> },
    { key: "price",   header: "Price",  cell: r => <span className="font-semibold tabular-nums">${r.price.toLocaleString()}</span> },
    { key: "status",  header: "Status", cell: r => <Badge variant={STATUS_VARIANT[r.status] ?? "default"} dot>{r.status.replace("_", " ")}</Badge> },
  ];

  const leadCols: Column<Lead>[] = [
    { key: "name",   header: "Lead",   cell: r => <span className="font-medium text-[var(--color-fg)] text-sm">{r.name}</span> },
    { key: "source", header: "Source", cell: r => <span className="text-xs text-[var(--color-muted)]">{r.source}</span> },
    { key: "budget", header: "Budget", cell: r => <span className="text-sm tabular-nums">{r.budget ? `$${r.budget.toLocaleString()}` : "—"}</span> },
    { key: "status", header: "Status", cell: r => <Badge variant={LEAD_VARIANT[r.status] ?? "default"} dot>{r.status.replace("_", " ")}</Badge> },
  ];

  if (loading) return <PageLoader />;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-sm text-[var(--color-muted)]">{new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</p>
        <h1 className="text-2xl font-bold text-[var(--color-fg)] mt-0.5">Welcome back{firstName ? `, ${firstName}` : ""}</h1>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {kpis.map(k => (
          <div key={k.label} className="flex flex-col gap-3 rounded-xl border p-4"
            style={{ borderColor: "color-mix(in srgb, var(--color-border) 55%, transparent)", background: "var(--color-surface)" }}>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg shrink-0" style={{ background: k.iconBg }}>
              <k.icon size={14} strokeWidth={2} />
            </div>
            <div>
              <p className="text-2xl font-bold text-[var(--color-fg)] tabular-nums leading-none">{k.value}</p>
              <p className="text-xs font-medium text-[var(--color-muted)] mt-1 leading-tight">{k.label}</p>
              <p className="text-[11px] mt-0.5 leading-tight text-[var(--color-muted)]">{k.sub}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* Listing pipeline */}
        <Card className="flex flex-col gap-4">
          <CardHeader><CardTitle>Listing Pipeline</CardTitle></CardHeader>
          {(["ACTIVE","PENDING","UNDER_CONTRACT","SOLD","WITHDRAWN"] as const).map(s => {
            const count = listings.filter(l => l.status === s).length;
            const pct   = listings.length ? Math.round((count / listings.length) * 100) : 0;
            const color = s === "ACTIVE" ? "#34d399" : s === "SOLD" ? "var(--color-accent)" : s === "UNDER_CONTRACT" ? "#60a5fa" : s === "WITHDRAWN" ? "#f87171" : "#f59e0b";
            return (
              <div key={s}>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-medium" style={{ color }}>{s.replace("_", " ")}</span>
                  <span className="text-[var(--color-muted)] tabular-nums">{count} · {pct}%</span>
                </div>
                <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "color-mix(in srgb, var(--color-border) 60%, transparent)" }}>
                  <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, backgroundColor: color }} />
                </div>
              </div>
            );
          })}
          <div className="border-t border-[var(--color-border)] pt-3 mt-auto">
            <p className="text-xs text-[var(--color-muted)]">Total: <span className="font-semibold text-[var(--color-fg)]">{listings.length}</span></p>
          </div>
        </Card>

        {/* Lead pipeline */}
        <Card className="flex flex-col gap-4">
          <CardHeader><CardTitle>Lead Pipeline</CardTitle></CardHeader>
          {(["NEW","CONTACTED","TOURING","OFFER_MADE","CLOSED","LOST"] as const).map(s => {
            const count = leads.filter(l => l.status === s).length;
            const pct   = leads.length ? Math.round((count / leads.length) * 100) : 0;
            const color = s === "CLOSED" ? "#34d399" : s === "LOST" ? "#f87171" : s === "OFFER_MADE" ? "#f59e0b" : "var(--color-accent)";
            return (
              <div key={s}>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-medium" style={{ color }}>{s.replace("_", " ")}</span>
                  <span className="text-[var(--color-muted)] tabular-nums">{count} · {pct}%</span>
                </div>
                <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "color-mix(in srgb, var(--color-border) 60%, transparent)" }}>
                  <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, backgroundColor: color }} />
                </div>
              </div>
            );
          })}
        </Card>

        {/* Activity feed */}
        <Card className="flex flex-col gap-4">
          <CardHeader><CardTitle>Activity Feed</CardTitle></CardHeader>
          <div className="flex flex-col gap-3 flex-1">
            {ACTIVITY.map((a, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="mt-0.5 h-2 w-2 rounded-full shrink-0"
                  style={{ background: a.type === "success" ? "#34d399" : a.type === "warn" ? "#f59e0b" : "var(--color-accent)" }} />
                <div>
                  <p className="text-xs text-[var(--color-fg)] leading-relaxed">{a.msg}</p>
                  <p className="text-[10px] text-[var(--color-muted)] mt-0.5">{a.time}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card noPad className="flex flex-col">
        <CardHeader className="px-5 pt-5 pb-0">
          <div className="flex items-center justify-between">
            <CardTitle>Recent Listings</CardTitle>
            <a href="/admin/listings" className="text-xs text-[var(--color-accent)] hover:underline">View all →</a>
          </div>
        </CardHeader>
        <div className="flex-1 mt-3">
          <DataTable columns={listingCols} data={listings.slice(0, 8)} keyExtractor={r => r.id} emptyState="No listings yet" />
        </div>
      </Card>

      <Card noPad className="flex flex-col">
        <CardHeader className="px-5 pt-5 pb-0">
          <div className="flex items-center justify-between">
            <CardTitle>Recent Leads</CardTitle>
            <a href="/admin/leads" className="text-xs text-[var(--color-accent)] hover:underline">View all →</a>
          </div>
        </CardHeader>
        <div className="flex-1 mt-3">
          <DataTable columns={leadCols} data={leads.slice(0, 6)} keyExtractor={r => r.id} emptyState="No leads yet" />
        </div>
      </Card>
    </div>
  );
}
