"use client";

import { useEffect, useState } from "react";
import { Badge, Button, DataTable, Drawer, PageLoader, EmptyState } from "@nexus/ui";
import { apiFetch } from "@/lib/api";
import type { Column } from "@nexus/ui";

interface Order {
  id: string; total: number; subtotal: number; tax: number;
  status: string; trackingNumber?: string;
  items: { id: string; name: string; qty: number; price: number }[];
  shippingLine1?: string; shippingCity?: string; shippingState?: string; shippingZip?: string;
  createdAt: string;
}

const STATUSES = ["PENDING","CONFIRMED","PROCESSING","SHIPPED","DELIVERED","CANCELLED","REFUNDED"];
const STATUS_VARIANT: Record<string, "warning" | "info" | "success" | "default" | "danger"> = {
  PENDING: "warning", CONFIRMED: "info", PROCESSING: "info", SHIPPED: "info",
  DELIVERED: "success", CANCELLED: "danger", REFUNDED: "default",
};

export default function ManagerOrdersPage() {
  const [orders,    setOrders]    = useState<Order[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [selected,  setSelected]  = useState<Order | null>(null);
  const [newStatus, setNewStatus] = useState("");
  const [tracking,  setTracking]  = useState("");
  const [saving,    setSaving]    = useState(false);
  const [filter,    setFilter]    = useState("ALL");

  const load = () => {
    apiFetch<{ data: Order[] }>("/ecommerce/orders")
      .then(r => setOrders(r.data)).catch(console.error).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const handleUpdate = async () => {
    if (!selected || !newStatus) return;
    setSaving(true);
    try {
      await apiFetch(`/ecommerce/orders/${selected.id}/status`, {
        method: "PATCH", body: { status: newStatus, trackingNumber: tracking || undefined },
      });
      setSelected(null); load();
    } catch (err: any) { console.error(err.message); }
    finally { setSaving(false); }
  };

  const filtered = filter === "ALL" ? orders : orders.filter(o => o.status === filter);

  const columns: Column<Order>[] = [
    { key: "id",     header: "Order",  cell: r => <span className="font-mono text-xs text-[var(--color-muted)]">#{r.id.slice(-8).toUpperCase()}</span> },
    { key: "items",  header: "Items",  cell: r => <span className="text-sm">{r.items.length}</span> },
    { key: "total",  header: "Total",  cell: r => <span className="font-semibold tabular-nums">${r.total.toFixed(2)}</span> },
    { key: "status", header: "Status", cell: r => <Badge variant={STATUS_VARIANT[r.status] ?? "default"} dot>{r.status}</Badge> },
    { key: "date",   header: "Date",   cell: r => <span className="text-xs text-[var(--color-muted)]">{new Date(r.createdAt).toLocaleDateString()}</span> },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div><h1 className="text-2xl font-bold text-[var(--color-fg)]">Orders</h1><p className="text-sm text-[var(--color-muted)] mt-0.5">Manage and fulfil orders</p></div>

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
        <EmptyState icon="🛒" title="No orders" description="Orders will appear here once placed by customers." />
      ) : (
        <DataTable columns={columns} data={filtered} keyExtractor={r => r.id} onRowClick={r => { setSelected(r); setNewStatus(r.status); setTracking(r.trackingNumber ?? ""); }} />
      )}

      <Drawer open={!!selected} onClose={() => setSelected(null)} title={selected ? `Order #${selected.id.slice(-8).toUpperCase()}` : ""}>
        {selected && (
          <div className="flex flex-col gap-5">
            <div className="rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] p-4">
              {selected.items.map(item => (
                <div key={item.id} className="flex justify-between text-sm py-1">
                  <span>{item.name} × {item.qty}</span>
                  <span className="tabular-nums">${(item.price * item.qty).toFixed(2)}</span>
                </div>
              ))}
              <div className="border-t border-[var(--color-border)] mt-2 pt-2 flex justify-between font-bold text-sm">
                <span>Total</span><span>${selected.total.toFixed(2)}</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-[var(--color-muted)]">Current:</span>
              <Badge variant={STATUS_VARIANT[selected.status] ?? "default"} dot>{selected.status}</Badge>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-[var(--color-muted)] uppercase tracking-wide">Update Status</label>
              <div className="grid grid-cols-2 gap-2">
                {STATUSES.map(s => (
                  <button key={s} onClick={() => setNewStatus(s)}
                    className={["rounded-lg border py-2 text-xs font-semibold transition-all",
                      newStatus === s ? "border-[var(--color-accent)] bg-[var(--color-accent)]/15 text-[var(--color-accent)]"
                        : "border-[var(--color-border)] text-[var(--color-muted)] hover:border-[var(--color-fg)]/30 hover:text-[var(--color-fg)]"].join(" ")}>
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {newStatus === "SHIPPED" && (
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-[var(--color-muted)] uppercase tracking-wide">Tracking Number</label>
                <input value={tracking} onChange={e => setTracking(e.target.value)} placeholder="e.g. TRK123456"
                  className="h-10 rounded-xl border px-3 text-sm outline-none"
                  style={{ borderColor: "var(--color-border)", background: "var(--color-surface)", color: "var(--color-fg)" }} />
              </div>
            )}

            <Button loading={saving} onClick={handleUpdate} disabled={!newStatus || newStatus === selected.status}>
              Update Status
            </Button>
          </div>
        )}
      </Drawer>
    </div>
  );
}
