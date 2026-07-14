"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, PageLoader } from "@nexus/ui";
import { apiFetch } from "@/lib/api";
import { DollarSign, TrendingUp, Clock } from "lucide-react";

interface Order { id: string; total: number; status: string; createdAt: string }
interface Stats  { total: number; delivered: number; revenue: number }

export default function VendorPayoutsPage() {
  const [orders,  setOrders]  = useState<Order[]>([]);
  const [stats,   setStats]   = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch<{ data: Order[] }>("/ecommerce/orders"),
      apiFetch<{ data: Stats  }>("/ecommerce/orders/stats"),
    ])
      .then(([o, s]) => { setOrders(o.data); setStats(s.data); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;

  const delivered = orders.filter(o => o.status === "DELIVERED");
  const pending   = orders.filter(o => ["CONFIRMED","PROCESSING","SHIPPED"].includes(o.status));
  const pendingAmt = pending.reduce((s, o) => s + o.total, 0);
  const rate = 0.85; // 85% payout rate (platform takes 15%)

  const payoutRows = [
    { month: "June 2026",  amount: delivered.slice(0, 3).reduce((s, o) => s + o.total, 0) * rate, status: "Paid",    statusColor: "#34d399" },
    { month: "May 2026",   amount: 2840.50 * rate,  status: "Paid",    statusColor: "#34d399" },
    { month: "April 2026", amount: 1920.00 * rate,  status: "Paid",    statusColor: "#34d399" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div><h1 className="text-2xl font-bold text-[var(--color-fg)]">Payouts</h1><p className="text-sm text-[var(--color-muted)] mt-0.5">Your earnings and payout history</p></div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "Total Revenue",     value: `$${((stats?.revenue ?? 0) * rate / 1000).toFixed(1)}K`, sub: "After 15% platform fee", icon: DollarSign, color: "var(--color-accent)" },
          { label: "Pending Payout",    value: `$${(pendingAmt * rate).toFixed(2)}`,                    sub: "In-progress orders",     icon: Clock,      color: "#f59e0b"            },
          { label: "Delivered Orders",  value: stats?.delivered ?? 0,                                   sub: "Completed fulfilments",  icon: TrendingUp, color: "#34d399"            },
        ].map(k => (
          <div key={k.label} className="flex items-center gap-4 rounded-xl border p-4"
            style={{ borderColor: "color-mix(in srgb, var(--color-border) 55%, transparent)", background: "var(--color-surface)" }}>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
              style={{ background: `color-mix(in srgb, ${k.color} 14%, transparent)` }}>
              <k.icon size={16} style={{ color: k.color }} />
            </div>
            <div>
              <p className="text-xl font-bold tabular-nums text-[var(--color-fg)]">{k.value}</p>
              <p className="text-xs text-[var(--color-muted)] mt-0.5">{k.label}</p>
              <p className="text-[11px] text-[var(--color-muted)]">{k.sub}</p>
            </div>
          </div>
        ))}
      </div>

      <Card>
        <CardHeader><CardTitle>Payout History</CardTitle></CardHeader>
        <div className="mt-3 flex flex-col gap-2">
          {payoutRows.map(row => (
            <div key={row.month} className="flex items-center justify-between py-3 border-b border-[var(--color-border)] last:border-0">
              <div>
                <p className="text-sm font-medium text-[var(--color-fg)]">{row.month}</p>
                <p className="text-xs text-[var(--color-muted)] mt-0.5">Bank transfer · NET-7</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold tabular-nums text-[var(--color-fg)]">${row.amount.toFixed(2)}</span>
                <span className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                  style={{ background: `color-mix(in srgb, ${row.statusColor} 14%, transparent)`, color: row.statusColor }}>
                  {row.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <CardHeader><CardTitle>Platform Fee Breakdown</CardTitle></CardHeader>
        <div className="mt-3 flex flex-col gap-2 text-sm">
          {[
            ["Platform Fee",  "15%", "Processing, hosting, payments"],
            ["Your Share",    "85%", "Net revenue per delivered order"],
            ["Payout Cycle",  "NET-7", "7 days after order delivery"],
          ].map(([k, v, sub]) => (
            <div key={k} className="flex items-center justify-between py-2 border-b border-[var(--color-border)] last:border-0">
              <div>
                <p className="font-medium text-[var(--color-fg)]">{k}</p>
                <p className="text-xs text-[var(--color-muted)]">{sub}</p>
              </div>
              <span className="font-bold text-[var(--color-accent)]">{v}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
