"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, Badge, DataTable, PageLoader } from "@nexus/ui";
import { apiFetch } from "@/lib/api";
import { useAuthStore } from "@nexus/auth";
import { Package, ShoppingCart, TrendingUp, DollarSign, Clock, CheckCircle } from "lucide-react";
import type { Column } from "@nexus/ui";

interface Product { id: string; name: string; category?: string; price: number; stock: number; status: string; createdAt: string }
interface Order   { id: string; customerId: string; total: number; status: string; items: { name: string }[]; createdAt: string }
interface Stats   { total: number; pending: number; processing: number; delivered: number; revenue: number }

const ORDER_VARIANT: Record<string, "warning" | "info" | "success" | "default" | "danger"> = {
  PENDING: "warning", CONFIRMED: "info", PROCESSING: "info", SHIPPED: "info", DELIVERED: "success", CANCELLED: "danger", REFUNDED: "default",
};
const PRODUCT_VARIANT: Record<string, "warning" | "info" | "success" | "default" | "danger"> = {
  ACTIVE: "success", INACTIVE: "default", PENDING_REVIEW: "warning", REJECTED: "danger",
};

const ACTIVITY = [
  { time: "3 min ago",  msg: "Order #1024 shipped — TrackID TRK88291",         type: "info"    },
  { time: "18 min ago", msg: "New vendor joined — TechGadgets Co.",              type: "success" },
  { time: "45 min ago", msg: "Product 'Wireless Keyboard' approved for listing", type: "success" },
  { time: "1 hr ago",   msg: "Order #1019 cancelled by customer",               type: "warn"    },
  { time: "2 hr ago",   msg: "$4,820 payout processed to Vendor #V-05",         type: "info"    },
];

export default function AdminDashboard() {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders,   setOrders]   = useState<Order[]>([]);
  const [stats,    setStats]    = useState<Stats | null>(null);
  const [loading,  setLoading]  = useState(true);
  const { firstName } = useAuthStore();

  useEffect(() => {
    Promise.all([
      apiFetch<{ data: Product[] }>("/ecommerce/products"),
      apiFetch<{ data: Order[]   }>("/ecommerce/orders"),
      apiFetch<{ data: Stats     }>("/ecommerce/orders/stats"),
    ])
      .then(([p, o, s]) => { setProducts(p.data); setOrders(o.data); setStats(s.data); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const kpis = [
    { label: "Total Orders",    value: stats?.total ?? 0,       sub: "All time",           icon: ShoppingCart, iconBg: "color-mix(in srgb, var(--color-accent) 14%, transparent)" },
    { label: "Pending",         value: stats?.pending ?? 0,     sub: "Awaiting fulfilment", icon: Clock,       iconBg: "color-mix(in srgb, #f59e0b 14%, transparent)"            },
    { label: "Processing",      value: stats?.processing ?? 0,  sub: "In warehouse",        icon: Package,     iconBg: "color-mix(in srgb, #60a5fa 14%, transparent)"            },
    { label: "Delivered",       value: stats?.delivered ?? 0,   sub: "Completed orders",    icon: CheckCircle, iconBg: "color-mix(in srgb, #34d399 14%, transparent)"            },
    { label: "Products",        value: products.length,          sub: "Listed in catalog",   icon: Package,     iconBg: "color-mix(in srgb, #a78bfa 14%, transparent)"            },
    { label: "Revenue",         value: `$${((stats?.revenue ?? 0) / 1000).toFixed(1)}K`, sub: "Delivered orders", icon: DollarSign, iconBg: "color-mix(in srgb, #34d399 14%, transparent)" },
  ];

  const productCols: Column<Product>[] = [
    { key: "name",     header: "Product",  cell: r => <div><p className="font-medium text-[var(--color-fg)] text-sm truncate max-w-[180px]">{r.name}</p><p className="text-xs text-[var(--color-muted)]">{r.category ?? "Uncategorised"}</p></div> },
    { key: "price",    header: "Price",    cell: r => <span className="font-semibold tabular-nums">${r.price.toFixed(2)}</span> },
    { key: "stock",    header: "Stock",    cell: r => <span className={`text-sm tabular-nums ${r.stock < 5 ? "text-red-400 font-semibold" : "text-[var(--color-muted)]"}`}>{r.stock}</span> },
    { key: "status",   header: "Status",   cell: r => <Badge variant={PRODUCT_VARIANT[r.status] ?? "default"} dot>{r.status.replace("_"," ")}</Badge> },
  ];

  const orderCols: Column<Order>[] = [
    { key: "id",     header: "Order",    cell: r => <span className="font-mono text-xs text-[var(--color-muted)]">#{r.id.slice(-6).toUpperCase()}</span> },
    { key: "items",  header: "Items",    cell: r => <span className="text-sm text-[var(--color-fg)]">{r.items.length} item{r.items.length !== 1 ? "s" : ""}</span> },
    { key: "total",  header: "Total",    cell: r => <span className="font-semibold tabular-nums">${r.total.toFixed(2)}</span> },
    { key: "status", header: "Status",   cell: r => <Badge variant={ORDER_VARIANT[r.status] ?? "default"} dot>{r.status}</Badge> },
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
        <Card className="flex flex-col gap-4">
          <CardHeader><CardTitle>Order Pipeline</CardTitle></CardHeader>
          {(["PENDING","CONFIRMED","PROCESSING","SHIPPED","DELIVERED","CANCELLED"] as const).map(s => {
            const count = orders.filter(o => o.status === s).length;
            const pct   = orders.length ? Math.round((count / orders.length) * 100) : 0;
            const color = s === "DELIVERED" ? "#34d399" : s === "CANCELLED" ? "#f87171" : s === "PENDING" ? "#f59e0b" : s === "SHIPPED" ? "#60a5fa" : "var(--color-accent)";
            return (
              <div key={s}>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-medium" style={{ color }}>{s}</span>
                  <span className="text-[var(--color-muted)] tabular-nums">{count} · {pct}%</span>
                </div>
                <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "color-mix(in srgb, var(--color-border) 60%, transparent)" }}>
                  <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, backgroundColor: color }} />
                </div>
              </div>
            );
          })}
          <div className="border-t border-[var(--color-border)] pt-3 mt-auto">
            <p className="text-xs text-[var(--color-muted)]">Total: <span className="font-semibold text-[var(--color-fg)]">{orders.length}</span></p>
          </div>
        </Card>

        <Card className="flex flex-col gap-4">
          <CardHeader><CardTitle>Product Status</CardTitle></CardHeader>
          {(["ACTIVE","PENDING_REVIEW","INACTIVE","REJECTED"] as const).map(s => {
            const count = products.filter(p => p.status === s).length;
            const pct   = products.length ? Math.round((count / products.length) * 100) : 0;
            const color = s === "ACTIVE" ? "#34d399" : s === "REJECTED" ? "#f87171" : s === "PENDING_REVIEW" ? "#f59e0b" : "var(--color-muted)";
            return (
              <div key={s}>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-medium" style={{ color }}>{s.replace("_"," ")}</span>
                  <span className="text-[var(--color-muted)] tabular-nums">{count} · {pct}%</span>
                </div>
                <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "color-mix(in srgb, var(--color-border) 60%, transparent)" }}>
                  <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, backgroundColor: color }} />
                </div>
              </div>
            );
          })}
        </Card>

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
            <CardTitle>Recent Orders</CardTitle>
            <a href="/admin/orders" className="text-xs text-[var(--color-accent)] hover:underline">View all →</a>
          </div>
        </CardHeader>
        <div className="flex-1 mt-3">
          <DataTable columns={orderCols} data={orders.slice(0, 8)} keyExtractor={r => r.id} emptyState="No orders yet" />
        </div>
      </Card>

      <Card noPad className="flex flex-col">
        <CardHeader className="px-5 pt-5 pb-0">
          <div className="flex items-center justify-between">
            <CardTitle>Recent Products</CardTitle>
            <a href="/admin/products" className="text-xs text-[var(--color-accent)] hover:underline">View all →</a>
          </div>
        </CardHeader>
        <div className="flex-1 mt-3">
          <DataTable columns={productCols} data={products.slice(0, 6)} keyExtractor={r => r.id} emptyState="No products yet" />
        </div>
      </Card>
    </div>
  );
}
