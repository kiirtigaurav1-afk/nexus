"use client";

import { useEffect, useState } from "react";
import { Badge, DataTable, PageLoader, EmptyState } from "@nexus/ui";
import { apiFetch } from "@/lib/api";
import type { Column } from "@nexus/ui";

interface Order {
  id: string; total: number; status: string; trackingNumber?: string;
  items: { name: string; qty: number; price: number }[]; createdAt: string;
}

const STATUS_VARIANT: Record<string, "warning" | "info" | "success" | "default" | "danger"> = {
  PENDING: "warning", CONFIRMED: "info", PROCESSING: "info", SHIPPED: "info",
  DELIVERED: "success", CANCELLED: "danger", REFUNDED: "default",
};

export default function VendorOrdersPage() {
  const [orders,  setOrders]  = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter,  setFilter]  = useState("ALL");

  useEffect(() => {
    apiFetch<{ data: Order[] }>("/ecommerce/orders")
      .then(r => setOrders(r.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  const STATUSES = ["PENDING","CONFIRMED","PROCESSING","SHIPPED","DELIVERED","CANCELLED"];
  const filtered = filter === "ALL" ? orders : orders.filter(o => o.status === filter);

  const columns: Column<Order>[] = [
    { key: "id",       header: "Order ID",  cell: r => <span className="font-mono text-xs text-[var(--color-muted)]">#{r.id.slice(-8).toUpperCase()}</span> },
    { key: "items",    header: "Items",     cell: r => <span className="text-sm">{r.items.map(i => `${i.name} ×${i.qty}`).join(", ")}</span> },
    { key: "total",    header: "Total",     cell: r => <span className="font-semibold tabular-nums">${r.total.toFixed(2)}</span> },
    { key: "tracking", header: "Tracking",  cell: r => <span className="font-mono text-xs text-[var(--color-muted)]">{r.trackingNumber ?? "—"}</span> },
    { key: "status",   header: "Status",    cell: r => <Badge variant={STATUS_VARIANT[r.status] ?? "default"} dot>{r.status}</Badge> },
    { key: "date",     header: "Date",      cell: r => <span className="text-xs text-[var(--color-muted)]">{new Date(r.createdAt).toLocaleDateString()}</span> },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div><h1 className="text-2xl font-bold text-[var(--color-fg)]">My Orders</h1><p className="text-sm text-[var(--color-muted)] mt-0.5">Orders placed for your products</p></div>

      <div className="flex gap-1.5 flex-wrap">
        {["ALL", ...STATUSES].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={["rounded-lg px-3 py-1.5 text-xs font-semibold transition-all",
              filter === f ? "bg-[var(--color-accent)] text-[var(--color-accent-fg)]"
                : "bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-muted)] hover:text-[var(--color-fg)]"].join(" ")}>
            {f}{f !== "ALL" && ` (${orders.filter(o => o.status === f).length})`}
          </button>
        ))}
      </div>

      {loading ? <PageLoader /> : filtered.length === 0 ? (
        <EmptyState icon="🛒" title="No orders" description="Orders for your products will appear here." />
      ) : (
        <DataTable columns={columns} data={filtered} keyExtractor={r => r.id} />
      )}
    </div>
  );
}
