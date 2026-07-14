"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, Badge, DataTable, PageLoader } from "@nexus/ui";
import { apiFetch } from "@/lib/api";
import { useAuthStore } from "@nexus/auth";
import { Building2, UserCheck, Calendar, CheckCircle } from "lucide-react";
import type { Column } from "@nexus/ui";

interface Listing { id: string; title: string; address: string; price: number; status: string; createdAt: string }
interface Lead    { id: string; name: string; status: string; budget?: number; createdAt: string }

const STATUS_VARIANT: Record<string, "warning"|"info"|"success"|"default"|"danger"> = {
  ACTIVE: "success", PENDING: "warning", UNDER_CONTRACT: "info", SOLD: "default", WITHDRAWN: "danger",
};
const LEAD_VARIANT: Record<string, "warning"|"info"|"success"|"default"|"danger"> = {
  NEW: "info", CONTACTED: "warning", TOURING: "info", OFFER_MADE: "warning", UNDER_CONTRACT: "info", CLOSED: "success", LOST: "danger",
};

export default function AgentDashboard() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [leads,    setLeads]    = useState<Lead[]>([]);
  const [loading,  setLoading]  = useState(true);
  const { firstName } = useAuthStore();

  useEffect(() => {
    Promise.all([
      apiFetch<{ data: Listing[] }>("/real-estate/listings"),
      apiFetch<{ data: Lead[]    }>("/real-estate/leads"),
    ]).then(([l, ld]) => { setListings(l.data); setLeads(ld.data); }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const kpis = [
    { label: "My Listings",    value: listings.length,                                     icon: Building2,  bg: "color-mix(in srgb, var(--color-accent) 14%, transparent)" },
    { label: "Active",         value: listings.filter(l => l.status === "ACTIVE").length,  icon: CheckCircle,bg: "color-mix(in srgb, #34d399 14%, transparent)"              },
    { label: "My Leads",       value: leads.length,                                        icon: UserCheck,  bg: "color-mix(in srgb, #60a5fa 14%, transparent)"              },
    { label: "Tours This Wk",  value: leads.filter(l => l.status === "TOURING").length,    icon: Calendar,   bg: "color-mix(in srgb, #f59e0b 14%, transparent)"              },
  ];

  const listingCols: Column<Listing>[] = [
    { key: "title",  header: "Property", cell: r => <div><p className="font-medium text-[var(--color-fg)] text-sm truncate max-w-[180px]">{r.title}</p><p className="text-xs text-[var(--color-muted)]">{r.address}</p></div> },
    { key: "price",  header: "Price",    cell: r => <span className="font-semibold tabular-nums">${r.price.toLocaleString()}</span> },
    { key: "status", header: "Status",   cell: r => <Badge variant={STATUS_VARIANT[r.status] ?? "default"} dot>{r.status.replace("_"," ")}</Badge> },
  ];
  const leadCols: Column<Lead>[] = [
    { key: "name",   header: "Lead",   cell: r => <span className="font-medium text-[var(--color-fg)] text-sm">{r.name}</span> },
    { key: "budget", header: "Budget", cell: r => <span className="text-sm tabular-nums">{r.budget ? `$${r.budget.toLocaleString()}` : "—"}</span> },
    { key: "status", header: "Status", cell: r => <Badge variant={LEAD_VARIANT[r.status] ?? "default"} dot>{r.status.replace("_"," ")}</Badge> },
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
            <div className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ background: k.bg }}><k.icon size={14} strokeWidth={2} /></div>
            <div>
              <p className="text-2xl font-bold text-[var(--color-fg)] tabular-nums leading-none">{k.value}</p>
              <p className="text-xs font-medium text-[var(--color-muted)] mt-1">{k.label}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <Card noPad>
          <CardHeader className="px-5 pt-5 pb-0"><div className="flex items-center justify-between"><CardTitle>My Listings</CardTitle><a href="/agent/listings" className="text-xs text-[var(--color-accent)] hover:underline">View all →</a></div></CardHeader>
          <div className="mt-3"><DataTable columns={listingCols} data={listings.slice(0,5)} keyExtractor={r => r.id} emptyState="No listings yet" /></div>
        </Card>
        <Card noPad>
          <CardHeader className="px-5 pt-5 pb-0"><div className="flex items-center justify-between"><CardTitle>My Leads</CardTitle><a href="/agent/leads" className="text-xs text-[var(--color-accent)] hover:underline">View all →</a></div></CardHeader>
          <div className="mt-3"><DataTable columns={leadCols} data={leads.slice(0,5)} keyExtractor={r => r.id} emptyState="No leads yet" /></div>
        </Card>
      </div>
    </div>
  );
}
