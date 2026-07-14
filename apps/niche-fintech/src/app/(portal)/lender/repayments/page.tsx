"use client";

import { useState } from "react";
import { Badge, DataTable } from "@nexus/ui";
import type { Column } from "@nexus/ui";
import { CalendarClock, CheckCircle2, Clock, AlertCircle, DollarSign } from "lucide-react";

// ─── Static repayment schedule ────────────────────────────────────────────────

type RepayStatus = "UPCOMING" | "RECEIVED" | "LATE";

interface Repayment {
  id: string;
  loanId: string;
  borrower: string;
  dueDate: string;
  principal: number;
  interest: number;
  status: RepayStatus;
}

const REPAYMENTS: Repayment[] = [
  { id: "R-101", loanId: "LON-1039", borrower: "Nova Cleaning Co.",   dueDate: "Jul 10, 2026", principal: 3375, interest: 300,  status: "UPCOMING"  },
  { id: "R-102", loanId: "LON-1035", borrower: "Summit Retail Group", dueDate: "Jul 12, 2026", principal: 2917, interest: 496,  status: "UPCOMING"  },
  { id: "R-103", loanId: "LON-1031", borrower: "Blue Star Logistics", dueDate: "Jun 20, 2026", principal: 5000, interest: 900,  status: "LATE"      },
  { id: "R-104", loanId: "LON-1041", borrower: "Apex Roofing LLC",    dueDate: "Jul 25, 2026", principal: 4722, interest: 673,  status: "UPCOMING"  },
  { id: "R-105", loanId: "LON-1037", borrower: "Greenfield Nursery",  dueDate: "Jun 28, 2026", principal: 2500, interest: 250,  status: "UPCOMING"  },
  { id: "R-106", loanId: "LON-1039", borrower: "Nova Cleaning Co.",   dueDate: "Jun 10, 2026", principal: 3375, interest: 320,  status: "RECEIVED"  },
  { id: "R-107", loanId: "LON-1035", borrower: "Summit Retail Group", dueDate: "Jun 12, 2026", principal: 2917, interest: 510,  status: "RECEIVED"  },
  { id: "R-108", loanId: "LON-1028", borrower: "Tidal Wave Media",    dueDate: "Jun 01, 2026", principal: 4167, interest: 480,  status: "RECEIVED"  },
  { id: "R-109", loanId: "LON-1037", borrower: "Greenfield Nursery",  dueDate: "May 28, 2026", principal: 2500, interest: 270,  status: "RECEIVED"  },
  { id: "R-110", loanId: "LON-1031", borrower: "Blue Star Logistics", dueDate: "May 20, 2026", principal: 5000, interest: 920,  status: "RECEIVED"  },
];

const STATUS_VARIANT: Record<RepayStatus, "warning" | "success" | "danger"> = {
  UPCOMING: "warning",
  RECEIVED: "success",
  LATE:     "danger",
};

const STATUS_COLOR: Record<RepayStatus, string> = {
  UPCOMING: "var(--color-accent)",
  RECEIVED: "#34d399",
  LATE:     "#f59e0b",
};

const STATUS_ICON: Record<RepayStatus, typeof Clock> = {
  UPCOMING: Clock,
  RECEIVED: CheckCircle2,
  LATE:     AlertCircle,
};

const FILTERS: { label: string; value: RepayStatus | "ALL" }[] = [
  { label: "All",      value: "ALL"      },
  { label: "Upcoming", value: "UPCOMING" },
  { label: "Received", value: "RECEIVED" },
  { label: "Late",     value: "LATE"     },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function LenderRepaymentsPage() {
  const [filter, setFilter] = useState<RepayStatus | "ALL">("ALL");

  const filtered = filter === "ALL" ? REPAYMENTS : REPAYMENTS.filter(r => r.status === filter);

  const expected  = REPAYMENTS.filter(r => r.status !== "RECEIVED").reduce((s, r) => s + r.principal + r.interest, 0);
  const received  = REPAYMENTS.filter(r => r.status === "RECEIVED").reduce((s, r) => s + r.principal + r.interest, 0);
  const lateAmt   = REPAYMENTS.filter(r => r.status === "LATE").reduce((s, r) => s + r.principal + r.interest, 0);
  const lateCount = REPAYMENTS.filter(r => r.status === "LATE").length;

  const KPIS = [
    { label: "Expected MTD",    value: `$${expected.toLocaleString()}`,  sub: "Outstanding payments",      color: "var(--color-accent)", icon: CalendarClock },
    { label: "Received",        value: `$${received.toLocaleString()}`,  sub: "Collected this month",      color: "#34d399",             icon: CheckCircle2  },
    { label: "Late",            value: `$${lateAmt.toLocaleString()}`,   sub: `${lateCount} overdue loan`, color: "#f59e0b",             icon: AlertCircle   },
    { label: "Total Interest",  value: `$${REPAYMENTS.filter(r => r.status === "RECEIVED").reduce((s, r) => s + r.interest, 0).toLocaleString()}`, sub: "Earned this month", color: "#a78bfa", icon: DollarSign },
  ];

  const columns: Column<Repayment>[] = [
    {
      key: "borrower",
      header: "Borrower",
      sortKey: "borrower",
      cell: r => {
        const Icon = STATUS_ICON[r.status];
        const c = STATUS_COLOR[r.status];
        return (
          <div className="flex items-center gap-3">
            <div
              className="flex h-8 w-8 items-center justify-center rounded-lg shrink-0"
              style={{ background: `color-mix(in srgb, ${c} 12%, transparent)` }}
            >
              <Icon size={14} style={{ color: c }} />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-[var(--color-fg)] truncate">{r.borrower}</p>
              <p className="text-[10px] text-[var(--color-muted)] tabular-nums">{r.loanId}</p>
            </div>
          </div>
        );
      },
    },
    {
      key: "dueDate",
      header: "Due Date",
      sortKey: "dueDate",
      cell: r => <span className="text-sm text-[var(--color-muted)] tabular-nums">{r.dueDate}</span>,
    },
    {
      key: "principal",
      header: "Principal",
      sortKey: "principal",
      align: "right",
      cell: r => <span className="text-sm tabular-nums text-[var(--color-fg)]">${r.principal.toLocaleString()}</span>,
    },
    {
      key: "interest",
      header: "Interest",
      sortKey: "interest",
      align: "right",
      cell: r => <span className="text-sm tabular-nums text-[var(--color-muted)]">${r.interest.toLocaleString()}</span>,
    },
    {
      key: "total",
      header: "Total Due",
      align: "right",
      cell: r => <span className="text-sm font-semibold tabular-nums text-[var(--color-accent)]">${(r.principal + r.interest).toLocaleString()}</span>,
    },
    {
      key: "status",
      header: "Status",
      sortKey: "status",
      align: "right",
      cell: r => <Badge variant={STATUS_VARIANT[r.status]} dot>{r.status}</Badge>,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-fg)]">Repayments</h1>
        <p className="text-sm text-[var(--color-muted)] mt-0.5">Track incoming repayments across your loan portfolio</p>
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

      {/* Filter pill tabs */}
      <div className="flex gap-2 flex-wrap">
        {FILTERS.map(f => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className="rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all"
            style={{
              background: filter === f.value ? "var(--color-accent)" : "var(--color-surface)",
              color:      filter === f.value ? "var(--color-accent-fg)" : "var(--color-fg)",
              border:     `1px solid ${filter === f.value ? "var(--color-accent)" : "color-mix(in srgb, var(--color-border) 55%, transparent)"}`,
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Schedule table */}
      <DataTable
        columns={columns}
        data={filtered}
        keyExtractor={r => r.id}
        searchPlaceholder="Search borrower or loan…"
        defaultSort={{ key: "dueDate", dir: "asc" }}
        emptyState="No repayments found"
      />
    </div>
  );
}