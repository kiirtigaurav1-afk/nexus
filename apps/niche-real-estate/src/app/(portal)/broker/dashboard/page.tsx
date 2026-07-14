"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, Badge, DataTable, PageLoader } from "@nexus/ui";
import { apiFetch } from "@/lib/api";
import { useAuthStore } from "@nexus/auth";
import { Building2, Users, TrendingUp, CheckCircle } from "lucide-react";
import type { Column } from "@nexus/ui";

interface Listing { id: string; title: string; address: string; price: number; status: string; agentId: string; commissionRate: number }
interface Lead    { id: string; name: string; status: string; budget?: number }

const STATUS_VARIANT: Record<string, "warning"|"info"|"success"|"default"|"danger"> = {
  ACTIVE: "success", PENDING: "warning", UNDER_CONTRACT: "info", SOLD: "default", WITHDRAWN: "danger",
};

export default function BrokerDashboard() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [leads,    setLeads]    = useState<Lead[]>([]);
  const [loading,  setLoading]  = useState(true);
  const { firstName } = useAuthStore();

  useEffect(() => {
    Promise.all([
      apiFetch<{ data: Listing[] }>("/real-estate/listings"),
      apiFetch<{ data: Lead[]    }>("/real-estate/leads"),
    ])
      .then(([l, ld]) => { setListings(l.data); setLeads(ld.data); })
      .catch(console.error).finally(() => setLoading(false));
  }, []);

  const activeListings = listings.filter(l => l.status === "ACTIVE").length;
  const soldListings   = listings.filter(l => l.status === "SOLD");
  const commission     = soldListings.reduce((s, l) => s + (l.price * (l.commissionRate / 100)), 0);
  const openLeads      = leads.filter(l => !["CLOSED","LOST"].includes(l.status)).length;

  const uniqueAgents = [...new Set(listings.map(l => l.agentId))].length;

  const kpis = [
    { label: "My Agents",       value: uniqueAgents,                                         icon: Users,    bg: "color-mix(in srgb, var(--color-accent) 14%, transparent)" },
    { label: "Active Listings", value: activeListings,                                       icon: Building2,bg: "color-mix(in srgb, #34d399 14%, transparent)"              },
    { label: "Pending Deals",   value: listings.filter(l => l.status === "UNDER_CONTRACT").length, icon: CheckCircle, bg: "color-mix(in srgb, #60a5fa 14%, transparent)"   },
    { label: "Commission MTD",  value: `$${(commission / 1000).toFixed(0)}K`,               icon: TrendingUp, bg: "color-mix(in srgb, #f59e0b 14%, transparent)"           },
  ];

  const listingCols: Column<Listing>[] = [
    { key: "title",  header: "Property", cell: r => <div><p className="font-medium text-[var(--color-fg)] text-sm truncate max-w-[180px]">{r.title}</p><p className="text-xs text-[var(--color-muted)]">{r.address}</p></div> },
    { key: "price",  header: "Price",    cell: r => <span className="font-semibold tabular-nums">${r.price.toLocaleString()}</span> },
    { key: "status", header: "Status",   cell: r => <Badge variant={STATUS_VARIANT[r.status] ?? "default"} dot>{r.status.replace("_"," ")}</Badge> },
    { key: "comm",   header: "Comm.",    cell: r => <span className="text-sm text-[var(--color-muted)]">{r.commissionRate}%</span> },
  ];

  if (loading) return <PageLoader />;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-sm text-[var(--color-muted)]">{new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</p>
        <h1 className="text-2xl font-bold text-[var(--color-fg)] mt-0.5">Welcome back{firstName ? `, ${firstName}` : ""}</h1>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {kpis.map(k => (
          <div key={k.label} className="flex flex-col gap-3 rounded-xl border p-4"
            style={{ borderColor: "color-mix(in srgb, var(--color-border) 55%, transparent)", background: "var(--color-surface)" }}>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ background: k.bg }}>
              <k.icon size={14} strokeWidth={2} />
            </div>
            <div>
              <p className="text-2xl font-bold text-[var(--color-fg)] tabular-nums leading-none">{k.value}</p>
              <p className="text-xs font-medium text-[var(--color-muted)] mt-1">{k.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <Card noPad className="flex flex-col">
          <CardHeader className="px-5 pt-5 pb-0">
            <div className="flex items-center justify-between">
              <CardTitle>My Listings</CardTitle>
              <a href="/broker/listings" className="text-xs text-[var(--color-accent)] hover:underline">View all →</a>
            </div>
          </CardHeader>
          <div className="flex-1 mt-3">
            <DataTable columns={listingCols} data={listings.slice(0, 6)} keyExtractor={r => r.id} emptyState="No listings yet" />
          </div>
        </Card>

        <Card className="flex flex-col gap-4">
          <CardHeader><CardTitle>Lead Summary</CardTitle></CardHeader>
          <div className="flex flex-col gap-3">
            {[["Open Leads", openLeads, "#60a5fa"], ["Closed", leads.filter(l=>l.status==="CLOSED").length, "#34d399"], ["Lost", leads.filter(l=>l.status==="LOST").length, "#f87171"]].map(([label, val, color]) => (
              <div key={String(label)} className="flex items-center justify-between">
                <span className="text-sm text-[var(--color-muted)]">{label}</span>
                <span className="text-lg font-bold tabular-nums" style={{ color: String(color) }}>{val}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
