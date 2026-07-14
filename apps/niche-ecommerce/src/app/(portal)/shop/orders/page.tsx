"use client";

import { useEffect, useState } from "react";
import { Badge, DataTable, Drawer, PageLoader, EmptyState } from "@nexus/ui";
import { apiFetch } from "@/lib/api";
import type { Column } from "@nexus/ui";

interface Order {
  id: string; total: number; subtotal: number; tax: number;
  status: string; trackingNumber?: string;
  items: { id: string; name: string; qty: number; price: number }[];
  shippingLine1?: string; shippingCity?: string; shippingState?: string;
  createdAt: string;
}

const STATUS_VARIANT: Record<string, "warning" | "info" | "success" | "default" | "danger"> = {
  PENDING: "warning", CONFIRMED: "info", PROCESSING: "info", SHIPPED: "info",
  DELIVERED: "success", CANCELLED: "danger", REFUNDED: "default",
};

export default function ShopOrdersPage() {
  const [orders,   setOrders]   = useState<Order[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [selected, setSelected] = useState<Order | null>(null);
  const [filter,   setFilter]   = useState("ALL");

  useEffect(() => {
    apiFetch<{ data: Order[] }>("/ecommerce/orders")
      .then(r => setOrders(r.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  const STATUSES = ["PENDING","PROCESSING","SHIPPED","DELIVERED","CANCELLED"];
  const filtered = filter === "ALL" ? orders : orders.filter(o => o.status === filter);

  const columns: Column<Order>[] = [
    { key: "id",       header: "Order",    cell: r => <span className="font-mono text-xs text-[var(--color-muted)]">#{r.id.slice(-8).toUpperCase()}</span> },
    { key: "items",    header: "Items",    cell: r => <span className="text-sm text-[var(--color-fg)]">{r.items.map(i => i.name).join(", ")}</span> },
    { key: "total",    header: "Total",    cell: r => <span className="font-semibold tabular-nums">${r.total.toFixed(2)}</span> },
    { key: "tracking", header: "Tracking", cell: r => <span className="font-mono text-xs text-[var(--color-muted)]">{r.trackingNumber ?? "—"}</span> },
    { key: "status",   header: "Status",   cell: r => <Badge variant={STATUS_VARIANT[r.status] ?? "default"} dot>{r.status}</Badge> },
    { key: "date",     header: "Date",     cell: r => <span className="text-xs text-[var(--color-muted)]">{new Date(r.createdAt).toLocaleDateString()}</span> },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div><h1 className="text-2xl font-bold text-[var(--color-fg)]">My Orders</h1><p className="text-sm text-[var(--color-muted)] mt-0.5">Track your order history and deliveries</p></div>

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
        <EmptyState icon="🛒" title="No orders yet" description="Your orders will appear here once you start shopping." />
      ) : (
        <DataTable columns={columns} data={filtered} keyExtractor={r => r.id} onRowClick={r => setSelected(r)} />
      )}

      <Drawer open={!!selected} onClose={() => setSelected(null)} title={selected ? `Order #${selected.id.slice(-8).toUpperCase()}` : ""}>
        {selected && (
          <div className="flex flex-col gap-5">
            <div className="rounded-xl border border-[var(--color-border)] p-4" style={{ background: "var(--color-surface)" }}>
              <p className="text-[10px] uppercase tracking-wider text-[var(--color-muted)] font-semibold mb-3">Items Ordered</p>
              {selected.items.map(item => (
                <div key={item.id} className="flex justify-between text-sm py-1.5 border-b border-[var(--color-border)] last:border-0">
                  <span className="text-[var(--color-fg)]">{item.name} × {item.qty}</span>
                  <span className="tabular-nums text-[var(--color-muted)]">${(item.price * item.qty).toFixed(2)}</span>
                </div>
              ))}
              <div className="mt-2 pt-2 flex flex-col gap-1">
                <div className="flex justify-between text-xs text-[var(--color-muted)]"><span>Subtotal</span><span>${selected.subtotal.toFixed(2)}</span></div>
                <div className="flex justify-between text-xs text-[var(--color-muted)]"><span>Tax</span><span>${selected.tax.toFixed(2)}</span></div>
                <div className="flex justify-between text-sm font-bold text-[var(--color-fg)] mt-1"><span>Total</span><span>${selected.total.toFixed(2)}</span></div>
              </div>
            </div>

            {selected.shippingLine1 && (
              <div className="rounded-xl border border-[var(--color-border)] p-4" style={{ background: "var(--color-surface)" }}>
                <p className="text-[10px] uppercase tracking-wider text-[var(--color-muted)] font-semibold mb-2">Shipping Address</p>
                <p className="text-sm text-[var(--color-fg)]">{selected.shippingLine1}</p>
                <p className="text-sm text-[var(--color-fg)]">{selected.shippingCity}, {selected.shippingState}</p>
              </div>
            )}

            {selected.trackingNumber && (
              <div className="rounded-xl border border-[var(--color-border)] p-4" style={{ background: "var(--color-surface)" }}>
                <p className="text-[10px] uppercase tracking-wider text-[var(--color-muted)] font-semibold mb-1">Tracking Number</p>
                <p className="text-sm font-mono text-[var(--color-fg)]">{selected.trackingNumber}</p>
              </div>
            )}

            <div className="flex items-center gap-2">
              <span className="text-xs text-[var(--color-muted)]">Status:</span>
              <Badge variant={STATUS_VARIANT[selected.status] ?? "default"} dot>{selected.status}</Badge>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
