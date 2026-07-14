"use client";

import { StatCard, Card, CardHeader, CardTitle, Badge, DataTable } from "@nexus/ui";
import type { Column } from "@nexus/ui";
import { DollarSign, TrendingUp, Calendar, CreditCard } from "lucide-react";

const MONTHLY = [
  { month: "Jan", revenue: 2800, appts: 22 }, { month: "Feb", revenue: 3100, appts: 24 },
  { month: "Mar", revenue: 2950, appts: 23 }, { month: "Apr", revenue: 3400, appts: 27 },
  { month: "May", revenue: 3250, appts: 25 }, { month: "Jun", revenue: 3600, appts: 28 },
  { month: "Jul", revenue: 1800, appts: 14 },
];

interface Payment {
  id: string; patient: string; service: string; date: string;
  gross: number; platformFee: number; net: number; status: "PAID" | "PENDING";
}

const PAYMENTS: Payment[] = [
  { id: "PAY-701", patient: "Emily Carter",    service: "Annual Checkup",          date: "Jul 10, 2026", gross: 150,  platformFee: 15,  net: 135,  status: "PENDING" },
  { id: "PAY-702", patient: "Marcus Williams", service: "Diabetes Review",         date: "Jul 10, 2026", gross: 160,  platformFee: 16,  net: 144,  status: "PENDING" },
  { id: "PAY-700", patient: "Demo Patient",    service: "Annual Checkup",          date: "Jun 28, 2026", gross: 200,  platformFee: 20,  net: 180,  status: "PAID"    },
  { id: "PAY-699", patient: "Liam Walker",     service: "Back Pain Consultation",  date: "Jul 03, 2026", gross: 150,  platformFee: 15,  net: 135,  status: "PAID"    },
  { id: "PAY-698", patient: "Sophia Adams",    service: "Biopsy Procedure",        date: "Jun 28, 2026", gross: 350,  platformFee: 35,  net: 315,  status: "PAID"    },
  { id: "PAY-697", patient: "Demo Patient",    service: "Blood Pressure Consult",  date: "May 15, 2026", gross: 150,  platformFee: 15,  net: 135,  status: "PAID"    },
  { id: "PAY-696", patient: "Demo Patient",    service: "Initial Consultation",    date: "Jan 05, 2026", gross: 150,  platformFee: 15,  net: 135,  status: "PAID"    },
];

const maxRev = Math.max(...MONTHLY.map(m => m.revenue));
const ytdRevenue = MONTHLY.reduce((s, m) => s + m.revenue, 0);
const thisMonth  = MONTHLY[MONTHLY.length - 1]!;
const pending    = PAYMENTS.filter(p => p.status === "PENDING").reduce((s, p) => s + p.net, 0);

const columns: Column<Payment>[] = [
  { key: "patient",  header: "Patient",  sortKey: "patient", cell: r => <span className="text-sm font-medium text-[var(--color-fg)]">{r.patient}</span> },
  { key: "service",  header: "Service",  cell: r => <span className="text-sm text-[var(--color-muted)]">{r.service}</span> },
  { key: "date",     header: "Date",     sortKey: "date",    cell: r => <span className="text-sm tabular-nums text-[var(--color-muted)]">{r.date}</span> },
  { key: "gross",    header: "Gross",    align: "right",     cell: r => <span className="text-sm tabular-nums">${r.gross}</span> },
  { key: "fee",      header: "Platform", align: "right",     cell: r => <span className="text-sm tabular-nums" style={{ color: "#f87171" }}>-${r.platformFee}</span> },
  { key: "net",      header: "You Earn", align: "right",     cell: r => <span className="text-sm tabular-nums font-bold text-[var(--color-accent)]">${r.net}</span> },
  { key: "status",   header: "Status",   align: "right",     cell: r => <Badge variant={r.status === "PAID" ? "success" : "warning"} dot>{r.status}</Badge> },
];

export default function PractitionerEarningsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-fg)]">Earnings</h1>
        <p className="text-sm text-[var(--color-muted)] mt-0.5">Your revenue and payout history</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="This Month"    value={`$${thisMonth.revenue.toLocaleString()}`} icon={<Calendar   size={15} />} delta={`${thisMonth.appts} appointments`} deltaPositive />
        <StatCard label="YTD Revenue"   value={`$${ytdRevenue.toLocaleString()}`}        icon={<DollarSign size={15} />} delta="2026 total"                        deltaPositive />
        <StatCard label="Pending Payout"value={`$${pending}`}                            icon={<CreditCard size={15} />} delta="Processing"                        deltaPositive={pending === 0} />
        <StatCard label="Platform Rate" value="10%"                                      icon={<TrendingUp size={15} />} delta="Per appointment"                   deltaPositive />
      </div>

      <Card className="flex flex-col gap-4">
        <CardHeader><CardTitle>Monthly Revenue</CardTitle></CardHeader>
        <div className="flex items-end gap-2" style={{ height: 96 }}>
          {MONTHLY.map(m => (
            <div key={m.month} className="flex flex-1 flex-col items-center gap-1">
              <span className="text-[10px] tabular-nums" style={{ color: "var(--color-accent)" }}>${(m.revenue/1000).toFixed(1)}K</span>
              <div className="w-full rounded-t transition-all"
                style={{ height: `${(m.revenue / maxRev) * 80}px`, background: "var(--color-accent)", opacity: 0.3 + (m.revenue / maxRev) * 0.7 }} />
              <span className="text-[10px] text-[var(--color-muted)]">{m.month}</span>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between text-xs text-[var(--color-muted)]">
          <span>Net revenue after 10% platform fee</span>
          <span className="tabular-nums">Jul partially complete</span>
        </div>
      </Card>

      <DataTable columns={columns} data={PAYMENTS} keyExtractor={r => r.id}
        searchPlaceholder="Search payments…" defaultSort={{ key: "date", dir: "desc" }} />
    </div>
  );
}
