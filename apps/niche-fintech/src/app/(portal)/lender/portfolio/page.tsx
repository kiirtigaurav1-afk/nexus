"use client";

import { Badge, DataTable } from "@nexus/ui";
import { DollarSign, TrendingUp, Briefcase, AlertCircle } from "lucide-react";
import type { Column } from "@nexus/ui";

// ─── Static portfolio data ────────────────────────────────────────────────────

const LOANS = [
  { id: "LON-1041", borrower: "Apex Roofing LLC",    amount: 85000,  outstanding: 78200,  rate: 9.5,  term: "18mo", disbursed: "Jun 25, 2026", nextPayment: "Jul 25, 2026", status: "CURRENT"  },
  { id: "LON-1039", borrower: "Nova Cleaning Co.",   amount: 45000,  outstanding: 39150,  rate: 8.0,  term: "12mo", disbursed: "Jun 10, 2026", nextPayment: "Jul 10, 2026", status: "CURRENT"  },
  { id: "LON-1037", borrower: "Greenfield Nursery",  amount: 30000,  outstanding: 22500,  rate: 10.0, term: "12mo", disbursed: "May 28, 2026", nextPayment: "Jun 28, 2026", status: "CURRENT"  },
  { id: "LON-1035", borrower: "Summit Retail Group", amount: 70000,  outstanding: 58333,  rate: 8.5,  term: "24mo", disbursed: "May 12, 2026", nextPayment: "Jun 12, 2026", status: "CURRENT"  },
  { id: "LON-1031", borrower: "Blue Star Logistics", amount: 120000, outstanding: 105000, rate: 9.0,  term: "24mo", disbursed: "Apr 20, 2026", nextPayment: "Jun 20, 2026", status: "LATE"     },
  { id: "LON-1028", borrower: "Tidal Wave Media",    amount: 25000,  outstanding: 0,      rate: 11.5, term: "6mo",  disbursed: "Mar 01, 2026", nextPayment: "–",            status: "PAID_OFF" },
  { id: "LON-1022", borrower: "Harbor Light Cafe",   amount: 18000,  outstanding: 0,      rate: 10.5, term: "6mo",  disbursed: "Jan 15, 2026", nextPayment: "–",            status: "PAID_OFF" },
];

const STATUS_VARIANT: Record<string, "success" | "warning" | "default"> = {
  CURRENT:  "success",
  LATE:     "warning",
  PAID_OFF: "default",
};

// ─── KPIs ─────────────────────────────────────────────────────────────────────

const totalDeployed   = LOANS.reduce((s, l) => s + l.amount, 0);
const totalOutstanding = LOANS.filter(l => l.status !== "PAID_OFF").reduce((s, l) => s + l.outstanding, 0);
const interestEarned  = LOANS.reduce((s, l) => s + (l.amount - l.outstanding) * (l.rate / 100) / 12, 0);
const lateCount       = LOANS.filter(l => l.status === "LATE").length;

const KPIS = [
  { label: "Total Deployed",      value: `$${(totalDeployed / 1000).toFixed(0)}K`,   sub: "All-time originations",      color: "var(--color-accent)", icon: DollarSign   },
  { label: "Outstanding Balance", value: `$${(totalOutstanding / 1000).toFixed(0)}K`, sub: "Across active loans",        color: "#60a5fa",             icon: Briefcase    },
  { label: "Interest Earned",     value: `$${Math.round(interestEarned).toLocaleString()}`, sub: "Estimated MTD",         color: "#34d399",             icon: TrendingUp   },
  { label: "Late Payments",       value: lateCount,                                    sub: lateCount > 0 ? "Requires follow-up" : "All clear", color: lateCount > 0 ? "#f59e0b" : "#34d399", icon: AlertCircle },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

type LoanRow = typeof LOANS[0];

export default function LenderPortfolioPage() {
  const columns: Column<LoanRow>[] = [
    {
      key: "borrower",
      header: "Borrower",
      sortKey: "borrower",
      cell: r => (
        <div>
          <p className="text-sm font-medium text-[var(--color-fg)]">{r.borrower}</p>
          <p className="text-[10px] text-[var(--color-muted)]">{r.id}</p>
        </div>
      ),
    },
    {
      key: "amount",
      header: "Loan Amount",
      sortKey: "amount",
      align: "right",
      cell: r => <span className="font-semibold tabular-nums text-[var(--color-fg)]">${r.amount.toLocaleString()}</span>,
    },
    {
      key: "outstanding",
      header: "Outstanding",
      sortKey: "outstanding",
      cell: r => (
        <div>
          <span className="font-medium tabular-nums text-[var(--color-fg)]">${r.outstanding.toLocaleString()}</span>
          {r.amount > 0 && (
            <div className="mt-1 h-1 w-16 rounded-full overflow-hidden" style={{ background: "color-mix(in srgb, var(--color-border) 45%, transparent)" }}>
              <div
                className="h-full rounded-full"
                style={{
                  width: `${100 - (r.outstanding / r.amount) * 100}%`,
                  background: "var(--color-accent)",
                }}
              />
            </div>
          )}
        </div>
      ),
    },
    {
      key: "rate",
      header: "Rate",
      sortKey: "rate",
      align: "right",
      cell: r => <span className="text-sm tabular-nums">{r.rate}% APR</span>,
    },
    {
      key: "term",
      header: "Term",
      cell: r => <span className="text-sm text-[var(--color-muted)]">{r.term}</span>,
    },
    {
      key: "disbursed",
      header: "Disbursed",
      sortKey: "disbursed",
      cell: r => <span className="text-xs text-[var(--color-muted)] tabular-nums">{r.disbursed}</span>,
    },
    {
      key: "nextPayment",
      header: "Next Payment",
      cell: r => <span className="text-xs text-[var(--color-muted)] tabular-nums">{r.nextPayment}</span>,
    },
    {
      key: "status",
      header: "Status",
      sortKey: "status",
      align: "right",
      cell: r => <Badge variant={STATUS_VARIANT[r.status] ?? "default"} dot>{r.status.replace("_", " ")}</Badge>,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-fg)]">Portfolio</h1>
        <p className="text-sm text-[var(--color-muted)] mt-0.5">All funded loans and their current performance</p>
      </div>

      {/* KPI chips */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {KPIS.map(k => (
          <div
            key={k.label}
            className="flex items-center gap-4 rounded-xl border p-4"
            style={{ borderColor: "color-mix(in srgb, var(--color-border) 55%, transparent)", background: "var(--color-surface)" }}
          >
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl shrink-0"
              style={{ background: `color-mix(in srgb, ${k.color} 14%, transparent)` }}
            >
              <k.icon size={16} strokeWidth={2} style={{ color: k.color }} />
            </div>
            <div>
              <p className="text-xl font-bold text-[var(--color-fg)] tabular-nums leading-none">{k.value}</p>
              <p className="text-xs text-[var(--color-muted)] mt-0.5">{k.label}</p>
              <p className="text-[10px] text-[var(--color-muted)]">{k.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={LOANS}
        keyExtractor={r => r.id}
        searchPlaceholder="Search borrower or loan ID…"
        defaultSort={{ key: "amount", dir: "desc" }}
        emptyState="No loans match your search"
      />
    </div>
  );
}