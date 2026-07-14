"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, Badge, DataTable, PageLoader, EmptyState } from "@nexus/ui";
import { apiFetch } from "@/lib/api";
import type { Column } from "@nexus/ui";

interface Listing { id: string; title: string; address: string; price: number; commissionRate: number; status: string; soldAt?: string; agentId: string }

export default function BrokerCommissionsPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    apiFetch<{ data: Listing[] }>("/real-estate/listings").then(r => setListings(r.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  const soldListings = listings.filter(l => l.status === "SOLD");
  const totalComm    = soldListings.reduce((s, l) => s + (l.price * (l.commissionRate / 100)), 0);
  const avgComm      = soldListings.length ? totalComm / soldListings.length : 0;

  const columns: Column<Listing>[] = [
    { key: "title",   header: "Property",    cell: r => <div><p className="font-medium text-[var(--color-fg)] text-sm truncate max-w-[180px]">{r.title}</p><p className="text-xs text-[var(--color-muted)]">{r.address}</p></div> },
    { key: "price",   header: "Sale Price",  cell: r => <span className="font-semibold tabular-nums">${r.price.toLocaleString()}</span> },
    { key: "rate",    header: "Rate",        cell: r => <span className="text-sm text-[var(--color-muted)]">{r.commissionRate}%</span> },
    { key: "earned",  header: "Commission",  cell: r => <span className="font-semibold tabular-nums text-[var(--color-accent)]">${(r.price * r.commissionRate / 100).toLocaleString()}</span> },
    { key: "status",  header: "Status",      cell: r => <Badge variant="default" dot>{r.status}</Badge> },
    { key: "date",    header: "Sold On",     cell: r => <span className="text-xs text-[var(--color-muted)]">{r.soldAt ? new Date(r.soldAt).toLocaleDateString() : "—"}</span> },
  ];

  if (loading) return <PageLoader />;

  return (
    <div className="flex flex-col gap-6">
      <div><h1 className="text-2xl font-bold text-[var(--color-fg)]">Commissions</h1><p className="text-sm text-[var(--color-muted)] mt-0.5">Commission earned from sold properties</p></div>

      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Total Earned",  value: `$${(totalComm / 1000).toFixed(1)}K` },
          { label: "Deals Closed",  value: soldListings.length                   },
          { label: "Avg. Per Deal", value: `$${(avgComm / 1000).toFixed(1)}K`   },
        ].map(s => (
          <Card key={s.label}>
            <p className="text-2xl font-bold text-[var(--color-fg)] tabular-nums">{s.value}</p>
            <p className="text-xs text-[var(--color-muted)] mt-1">{s.label}</p>
          </Card>
        ))}
      </div>

      {soldListings.length === 0 ? <EmptyState icon="💰" title="No commissions yet" description="Commissions appear here when listings are marked as sold." />
        : <DataTable columns={columns} data={soldListings} keyExtractor={r => r.id} />}
    </div>
  );
}
