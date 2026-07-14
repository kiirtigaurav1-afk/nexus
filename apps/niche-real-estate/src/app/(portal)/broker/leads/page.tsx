"use client";

import { useEffect, useState } from "react";
import { Badge, DataTable, PageLoader, EmptyState } from "@nexus/ui";
import { apiFetch } from "@/lib/api";
import type { Column } from "@nexus/ui";

interface Lead { id: string; name: string; source: string; status: string; budget?: number; createdAt: string }

const STATUS_VARIANT: Record<string, "warning"|"info"|"success"|"default"|"danger"> = {
  NEW: "info", CONTACTED: "warning", TOURING: "info", OFFER_MADE: "warning", UNDER_CONTRACT: "info", CLOSED: "success", LOST: "danger",
};

export default function BrokerLeadsPage() {
  const [leads,   setLeads]   = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ data: Lead[] }>("/real-estate/leads").then(r => setLeads(r.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  const columns: Column<Lead>[] = [
    { key: "name",   header: "Lead",   cell: r => <span className="font-medium text-[var(--color-fg)] text-sm">{r.name}</span> },
    { key: "source", header: "Source", cell: r => <span className="text-xs text-[var(--color-muted)]">{r.source}</span> },
    { key: "budget", header: "Budget", cell: r => <span className="text-sm tabular-nums">{r.budget ? `$${r.budget.toLocaleString()}` : "—"}</span> },
    { key: "status", header: "Status", cell: r => <Badge variant={STATUS_VARIANT[r.status] ?? "default"} dot>{r.status.replace("_"," ")}</Badge> },
    { key: "date",   header: "Date",   cell: r => <span className="text-xs text-[var(--color-muted)]">{new Date(r.createdAt).toLocaleDateString()}</span> },
  ];

  if (loading) return <PageLoader />;
  return (
    <div className="flex flex-col gap-6">
      <div><h1 className="text-2xl font-bold text-[var(--color-fg)]">Leads</h1><p className="text-sm text-[var(--color-muted)] mt-0.5">All leads under your brokerage</p></div>
      {leads.length === 0 ? <EmptyState icon="👤" title="No leads yet" description="" />
        : <DataTable columns={columns} data={leads} keyExtractor={r => r.id} />}
    </div>
  );
}
