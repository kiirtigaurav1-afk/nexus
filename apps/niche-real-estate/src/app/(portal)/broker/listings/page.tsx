"use client";

import { useEffect, useState } from "react";
import { Badge, DataTable, PageLoader, EmptyState } from "@nexus/ui";
import { apiFetch } from "@/lib/api";
import type { Column } from "@nexus/ui";

interface Listing { id: string; title: string; address: string; city: string; type: string; price: number; status: string; commissionRate: number; createdAt: string }

const STATUS_VARIANT: Record<string, "warning"|"info"|"success"|"default"|"danger"> = {
  ACTIVE: "success", PENDING: "warning", UNDER_CONTRACT: "info", SOLD: "default", WITHDRAWN: "danger",
};

export default function BrokerListingsPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [filter,   setFilter]   = useState("ALL");

  useEffect(() => {
    apiFetch<{ data: Listing[] }>("/real-estate/listings").then(r => setListings(r.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  const STATUSES = ["ACTIVE","PENDING","UNDER_CONTRACT","SOLD","WITHDRAWN"];
  const filtered  = filter === "ALL" ? listings : listings.filter(l => l.status === filter);

  const columns: Column<Listing>[] = [
    { key: "title",  header: "Property", cell: r => <div><p className="font-medium text-[var(--color-fg)] text-sm truncate max-w-[180px]">{r.title}</p><p className="text-xs text-[var(--color-muted)]">{r.address}, {r.city}</p></div> },
    { key: "type",   header: "Type",     cell: r => <span className="text-xs text-[var(--color-muted)]">{r.type}</span> },
    { key: "price",  header: "Price",    cell: r => <span className="font-semibold tabular-nums">${r.price.toLocaleString()}</span> },
    { key: "comm",   header: "Comm.",    cell: r => <span className="text-sm text-[var(--color-muted)]">{r.commissionRate}%</span> },
    { key: "status", header: "Status",   cell: r => <Badge variant={STATUS_VARIANT[r.status] ?? "default"} dot>{r.status.replace("_"," ")}</Badge> },
    { key: "date",   header: "Listed",   cell: r => <span className="text-xs text-[var(--color-muted)]">{new Date(r.createdAt).toLocaleDateString()}</span> },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div><h1 className="text-2xl font-bold text-[var(--color-fg)]">Listings</h1><p className="text-sm text-[var(--color-muted)] mt-0.5">All listings under your brokerage</p></div>
      <div className="flex gap-1.5 flex-wrap">
        {["ALL", ...STATUSES].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={["rounded-lg px-3 py-1.5 text-xs font-semibold transition-all",
              filter === f ? "bg-[var(--color-accent)] text-[var(--color-accent-fg)]"
                : "bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-muted)] hover:text-[var(--color-fg)]"].join(" ")}>
            {f.replace("_"," ")}{f !== "ALL" && ` (${listings.filter(l => l.status === f).length})`}
          </button>
        ))}
      </div>
      {loading ? <PageLoader /> : filtered.length === 0 ? <EmptyState icon="🏠" title="No listings found" description="" />
        : <DataTable columns={columns} data={filtered} keyExtractor={r => r.id} />}
    </div>
  );
}
