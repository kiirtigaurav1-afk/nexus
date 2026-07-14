"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, Badge, PageLoader } from "@nexus/ui";
import { apiFetch } from "@/lib/api";
import { useAuthStore } from "@nexus/auth";
import { ShoppingBag, Clock, CheckCircle, Package } from "lucide-react";

interface Order { id: string; total: number; status: string; items: { name: string }[]; createdAt: string }

const STATUS_VARIANT: Record<string, "warning" | "info" | "success" | "default" | "danger"> = {
  PENDING: "warning", CONFIRMED: "info", PROCESSING: "info", SHIPPED: "info",
  DELIVERED: "success", CANCELLED: "danger", REFUNDED: "default",
};

export default function ShopDashboard() {
  const [orders,  setOrders]  = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const { firstName } = useAuthStore();

  useEffect(() => {
    apiFetch<{ data: Order[] }>("/ecommerce/orders")
      .then(r => setOrders(r.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  const active    = orders.filter(o => !["DELIVERED","CANCELLED","REFUNDED"].includes(o.status));
  const delivered = orders.filter(o => o.status === "DELIVERED");

  if (loading) return <PageLoader />;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-sm text-[var(--color-muted)]">{new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</p>
        <h1 className="text-2xl font-bold text-[var(--color-fg)] mt-0.5">Welcome back{firstName ? `, ${firstName}` : ""} 👋</h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "Total Orders",    value: orders.length,     sub: "All time",          icon: ShoppingBag, color: "var(--color-accent)" },
          { label: "Active Orders",   value: active.length,     sub: "In progress",       icon: Clock,       color: "#f59e0b"            },
          { label: "Delivered",       value: delivered.length,  sub: "Successfully delivered", icon: CheckCircle, color: "#34d399"       },
        ].map(k => (
          <div key={k.label} className="flex items-center gap-4 rounded-xl border p-4"
            style={{ borderColor: "color-mix(in srgb, var(--color-border) 55%, transparent)", background: "var(--color-surface)" }}>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
              style={{ background: `color-mix(in srgb, ${k.color} 14%, transparent)` }}>
              <k.icon size={16} style={{ color: k.color }} />
            </div>
            <div>
              <p className="text-2xl font-bold tabular-nums text-[var(--color-fg)]">{k.value}</p>
              <p className="text-xs text-[var(--color-muted)] mt-0.5">{k.label}</p>
              <p className="text-[11px] text-[var(--color-muted)]">{k.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {active.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Active Orders</CardTitle>
              <a href="/shop/orders" className="text-xs text-[var(--color-accent)] hover:underline">View all →</a>
            </div>
          </CardHeader>
          <div className="mt-3 flex flex-col gap-3">
            {active.slice(0, 5).map(o => (
              <div key={o.id} className="flex items-center justify-between rounded-xl border p-3"
                style={{ borderColor: "color-mix(in srgb, var(--color-border) 55%, transparent)", background: "color-mix(in srgb, var(--color-surface) 60%, transparent)" }}>
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg"
                    style={{ background: "color-mix(in srgb, var(--color-accent) 10%, transparent)" }}>
                    <Package size={15} style={{ color: "var(--color-accent)" }} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[var(--color-fg)]">Order #{o.id.slice(-6).toUpperCase()}</p>
                    <p className="text-xs text-[var(--color-muted)]">{o.items.length} item{o.items.length !== 1 ? "s" : ""} · ${o.total.toFixed(2)}</p>
                  </div>
                </div>
                <Badge variant={STATUS_VARIANT[o.status] ?? "default"} dot>{o.status}</Badge>
              </div>
            ))}
          </div>
        </Card>
      )}

      {orders.length === 0 && (
        <Card>
          <div className="flex flex-col items-center py-10 gap-3">
            <div className="text-4xl">🛍️</div>
            <p className="font-semibold text-[var(--color-fg)]">No orders yet</p>
            <p className="text-sm text-[var(--color-muted)] text-center max-w-xs">Your orders will appear here once you start shopping.</p>
          </div>
        </Card>
      )}
    </div>
  );
}
