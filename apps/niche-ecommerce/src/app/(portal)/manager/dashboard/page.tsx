"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, Badge, DataTable, PageLoader } from "@nexus/ui";
import { apiFetch } from "@/lib/api";
import { useAuthStore } from "@nexus/auth";
import { Package, ShoppingCart, Warehouse, AlertCircle } from "lucide-react";
import type { Column } from "@nexus/ui";

interface Product { id: string; name: string; price: number; stock: number; status: string; category?: string }
interface Order   { id: string; total: number; status: string; items: { name: string }[]; createdAt: string }
interface Stats   { total: number; pending: number; processing: number; delivered: number; revenue: number }

const STATUS_VARIANT: Record<string, "warning" | "info" | "success" | "default" | "danger"> = {
  PENDING: "warning", CONFIRMED: "info", PROCESSING: "info", SHIPPED: "info",
  DELIVERED: "success", CANCELLED: "danger", REFUNDED: "default",
};

export default function ManagerDashboard() {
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

  const lowStock = products.filter(p => p.stock < 10);

  const kpis = [
    { label: "Total Products", value: products.length,        sub: "In catalog",           icon: Package,     iconBg: "color-mix(in srgb, var(--color-accent) 14%, transparent)" },
    { label: "Pending Review", value: products.filter(p => p.status === "PENDING_REVIEW").length, sub: "Awaiting approval", icon: AlertCircle, iconBg: "color-mix(in srgb, #f59e0b 14%, transparent)" },
    { label: "Open Orders",    value: (stats?.pending ?? 0) + (stats?.processing ?? 0), sub: "Being fulfilled", icon: ShoppingCart, iconBg: "color-mix(in srgb, #60a5fa 14%, transparent)" },
    { label: "Low Stock Items", value: lowStock.length,       sub: "Under 10 units",       icon: Warehouse,   iconBg: "color-mix(in srgb, #f87171 14%, transparent)"            },
  ];

  const productCols: Column<Product>[] = [
    { key: "name",   header: "Product",  cell: r => <div><p className="font-medium text-[var(--color-fg)] text-sm">{r.name}</p><p className="text-xs text-[var(--color-muted)]">{r.category ?? "—"}</p></div> },
    { key: "price",  header: "Price",    cell: r => <span className="tabular-nums">${r.price.toFixed(2)}</span> },
    { key: "stock",  header: "Stock",    cell: r => <span className={r.stock < 10 ? "text-red-400 font-semibold" : "text-[var(--color-muted)]"}>{r.stock}</span> },
    { key: "status", header: "Status",   cell: r => <Badge variant={r.status === "ACTIVE" ? "success" : r.status === "PENDING_REVIEW" ? "warning" : "default"} dot>{r.status.replace("_"," ")}</Badge> },
  ];

  const orderCols: Column<Order>[] = [
    { key: "id",     header: "Order",  cell: r => <span className="font-mono text-xs text-[var(--color-muted)]">#{r.id.slice(-6).toUpperCase()}</span> },
    { key: "items",  header: "Items",  cell: r => <span className="text-sm">{r.items.length}</span> },
    { key: "total",  header: "Total",  cell: r => <span className="font-semibold tabular-nums">${r.total.toFixed(2)}</span> },
    { key: "status", header: "Status", cell: r => <Badge variant={STATUS_VARIANT[r.status] ?? "default"} dot>{r.status}</Badge> },
  ];

  if (loading) return <PageLoader />;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-sm text-[var(--color-muted)]">{new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</p>
        <h1 className="text-2xl font-bold text-[var(--color-fg)] mt-0.5">Welcome back{firstName ? `, ${firstName}` : ""}</h1>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(k => (
          <div key={k.label} className="flex flex-col gap-3 rounded-xl border p-4"
            style={{ borderColor: "color-mix(in srgb, var(--color-border) 55%, transparent)", background: "var(--color-surface)" }}>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ background: k.iconBg }}>
              <k.icon size={14} strokeWidth={2} />
            </div>
            <div>
              <p className="text-2xl font-bold text-[var(--color-fg)] tabular-nums leading-none">{k.value}</p>
              <p className="text-xs font-medium text-[var(--color-muted)] mt-1">{k.label}</p>
              <p className="text-[11px] mt-0.5 text-[var(--color-muted)]">{k.sub}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <Card noPad className="flex flex-col">
          <CardHeader className="px-5 pt-5 pb-0">
            <div className="flex items-center justify-between">
              <CardTitle>Products Pending Review</CardTitle>
              <a href="/manager/products" className="text-xs text-[var(--color-accent)] hover:underline">View all →</a>
            </div>
          </CardHeader>
          <div className="flex-1 mt-3">
            <DataTable columns={productCols} data={products.filter(p => p.status === "PENDING_REVIEW").slice(0, 6)} keyExtractor={r => r.id} emptyState="No pending products" />
          </div>
        </Card>

        <Card noPad className="flex flex-col">
          <CardHeader className="px-5 pt-5 pb-0">
            <div className="flex items-center justify-between">
              <CardTitle>Recent Orders</CardTitle>
              <a href="/manager/orders" className="text-xs text-[var(--color-accent)] hover:underline">View all →</a>
            </div>
          </CardHeader>
          <div className="flex-1 mt-3">
            <DataTable columns={orderCols} data={orders.slice(0, 6)} keyExtractor={r => r.id} emptyState="No orders yet" />
          </div>
        </Card>
      </div>
    </div>
  );
}
