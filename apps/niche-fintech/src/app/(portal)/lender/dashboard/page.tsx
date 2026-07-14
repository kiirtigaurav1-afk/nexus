"use client";

import { Card, CardHeader, CardTitle, Badge, DataTable } from "@nexus/ui";
import { useAuthStore } from "@nexus/auth";
import {
  DollarSign, TrendingUp, Briefcase, CalendarClock,
} from "lucide-react";
import type { Column } from "@nexus/ui";

// ─── Static dummy data ────────────────────────────────────────────────────────

const FUNDED_LOANS = [
  { id: "LON-1041", borrower: "Apex Roofing LLC",    amount: 85000,  rate: 9.5,  term: "18mo", disbursed: "Jun 25, 2026", nextPayment: "Jul 25, 2026", status: "CURRENT"  },
  { id: "LON-1039", borrower: "Nova Cleaning Co.",   amount: 45000,  rate: 8.0,  term: "12mo", disbursed: "Jun 10, 2026", nextPayment: "Jul 10, 2026", status: "CURRENT"  },
  { id: "LON-1037", borrower: "Greenfield Nursery",  amount: 30000,  rate: 10.0, term: "12mo", disbursed: "May 28, 2026", nextPayment: "Jun 28, 2026", status: "CURRENT"  },
  { id: "LON-1035", borrower: "Summit Retail Group", amount: 70000,  rate: 8.5,  term: "24mo", disbursed: "May 12, 2026", nextPayment: "Jun 12, 2026", status: "CURRENT"  },
  { id: "LON-1031", borrower: "Blue Star Logistics", amount: 120000, rate: 9.0,  term: "24mo", disbursed: "Apr 20, 2026", nextPayment: "Jun 20, 2026", status: "LATE"     },
  { id: "LON-1028", borrower: "Tidal Wave Media",    amount: 25000,  rate: 11.5, term: "6mo",  disbursed: "Mar 01, 2026", nextPayment: "–",            status: "PAID_OFF" },
];

const REPAYMENTS = [
  { due: "Jul 10, 2026", borrower: "Nova Cleaning Co.",   amount: 3938,  status: "Upcoming" },
  { due: "Jul 12, 2026", borrower: "Summit Retail Group", amount: 3150,  status: "Upcoming" },
  { due: "Jul 20, 2026", borrower: "Blue Star Logistics", amount: 10800, status: "Upcoming" },
  { due: "Jul 25, 2026", borrower: "Apex Roofing LLC",    amount: 5312,  status: "Upcoming" },
];

const MONTHLY = [
  { month: "Jan", amt: 18 },
  { month: "Feb", amt: 24 },
  { month: "Mar", amt: 21 },
  { month: "Apr", amt: 30 },
  { month: "May", amt: 28 },
  { month: "Jun", amt: 36 },
  { month: "Jul", amt: 42 },
];

const STATUS_VARIANT: Record<string, "success" | "warning" | "default"> = {
  CURRENT:  "success",
  LATE:     "warning",
  PAID_OFF: "default",
};

const maxAmt = Math.max(...MONTHLY.map(m => m.amt));

const KPIS = [
  { label: "Capital Deployed",  value: "$375K",  sub: "Across 5 active loans",  icon: DollarSign,   color: "var(--color-accent)" },
  { label: "Active Loans",      value: "5",      sub: "1 late — needs review",  icon: Briefcase,    color: "#60a5fa"             },
  { label: "Interest Earned",   value: "$18.4K", sub: "Month-to-date",          icon: TrendingUp,   color: "#34d399"             },
  { label: "Portfolio Yield",   value: "9.2%",   sub: "Blended APR",            icon: CalendarClock, color: "#a78bfa"            },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function LenderDashboard() {
  const { firstName } = useAuthStore();

  const loanColumns: Column<typeof FUNDED_LOANS[0]>[] = [
    {
      key: "borrower",
      header: "Borrower",
      cell: r => (
        <div>
          <p className="text-sm font-medium text-[var(--color-fg)]">{r.borrower}</p>
          <p className="text-[10px] text-[var(--color-muted)]">{r.id}</p>
        </div>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      cell: r => <span className="font-semibold tabular-nums text-[var(--color-fg)]">${r.amount.toLocaleString()}</span>,
    },
    {
      key: "rate",
      header: "Rate",
      cell: r => <span className="text-sm tabular-nums">{r.rate}% APR</span>,
    },
    {
      key: "nextPayment",
      header: "Next Payment",
      cell: r => <span className="text-xs text-[var(--color-muted)] tabular-nums">{r.nextPayment}</span>,
    },
    {
      key: "status",
      header: "Status",
      cell: r => <Badge variant={STATUS_VARIANT[r.status] ?? "default"} dot>{r.status.replace("_", " ")}</Badge>,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div>
        <p className="text-sm text-[var(--color-muted)]">
          {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
        </p>
        <h1 className="text-2xl font-bold text-[var(--color-fg)] mt-0.5">
          Welcome back{firstName ? `, ${firstName}` : ""}
        </h1>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {KPIS.map(k => (
          <div
            key={k.label}
            className="flex flex-col gap-3 rounded-xl border p-4"
            style={{ borderColor: "color-mix(in srgb, var(--color-border) 55%, transparent)", background: "var(--color-surface)" }}
          >
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl"
              style={{ background: `color-mix(in srgb, ${k.color} 14%, transparent)` }}
            >
              <k.icon size={15} strokeWidth={2} style={{ color: k.color }} />
            </div>
            <div>
              <p className="text-2xl font-bold text-[var(--color-fg)] tabular-nums leading-none">{k.value}</p>
              <p className="text-xs font-medium text-[var(--color-muted)] mt-1 leading-tight">{k.label}</p>
              <p className="text-[11px] mt-0.5 leading-tight text-[var(--color-muted)]">{k.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Middle row: bar chart + upcoming repayments */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-5">
        {/* Interest earned chart */}
        <Card className="xl:col-span-3 flex flex-col gap-4">
          <CardHeader>
            <CardTitle>Interest Earned ($K) — 2026</CardTitle>
          </CardHeader>
          <div className="flex items-end gap-2 flex-1" style={{ minHeight: 96 }}>
            {MONTHLY.map(m => (
              <div key={m.month} className="flex flex-1 flex-col items-center gap-1">
                <span className="text-[10px] tabular-nums" style={{ color: "var(--color-accent)" }}>{m.amt}</span>
                <div
                  className="w-full rounded-t transition-all"
                  style={{
                    height: `${(m.amt / maxAmt) * 88}px`,
                    background: "var(--color-accent)",
                    opacity: 0.4 + (m.amt / maxAmt) * 0.6,
                  }}
                />
                <span className="text-[10px] text-[var(--color-muted)]">{m.month}</span>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-[var(--color-muted)]">Interest income by month — YTD 2026</p>
        </Card>

        {/* Upcoming repayments */}
        <Card className="xl:col-span-2 flex flex-col gap-3">
          <CardHeader>
            <CardTitle>Upcoming Repayments</CardTitle>
          </CardHeader>
          <div className="flex flex-col divide-y divide-[color-mix(in_srgb,var(--color-border)_45%,transparent)]">
            {REPAYMENTS.map((r, i) => (
              <div key={i} className="flex items-center justify-between py-3 gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[var(--color-fg)] truncate">{r.borrower}</p>
                  <p className="text-[10px] text-[var(--color-muted)] mt-0.5">{r.due}</p>
                </div>
                <span className="text-sm font-semibold tabular-nums text-[var(--color-fg)] shrink-0">
                  ${r.amount.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
          <a
            href="/lender/repayments"
            className="text-xs mt-auto text-center"
            style={{ color: "var(--color-accent)" }}
          >
            View full schedule →
          </a>
        </Card>
      </div>

      {/* Funded loans table */}
      <Card noPad>
        <CardHeader className="px-5 pt-5 pb-0">
          <div className="flex items-center justify-between">
            <CardTitle>Active Portfolio</CardTitle>
            <a href="/lender/portfolio" className="text-xs" style={{ color: "var(--color-accent)" }}>
              View all →
            </a>
          </div>
        </CardHeader>
        <div className="mt-3">
          <DataTable
            columns={loanColumns}
            data={FUNDED_LOANS}
            keyExtractor={r => r.id}
            emptyState="No funded loans"
          />
        </div>
      </Card>
    </div>
  );
}