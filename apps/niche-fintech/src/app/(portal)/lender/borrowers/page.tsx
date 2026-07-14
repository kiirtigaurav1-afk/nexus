"use client";

import { Badge, DataTable } from "@nexus/ui";
import type { Column } from "@nexus/ui";
import { Users, AlertCircle } from "lucide-react";

// ─── Static borrower data ─────────────────────────────────────────────────────

type BorrowerStatus = "CURRENT" | "LATE" | "PAID_OFF";

interface Borrower {
  id: string;
  name: string;
  industry: string;
  loanId: string;
  loanAmount: number;
  outstanding: number;
  creditScore: number;
  since: string;
  status: BorrowerStatus;
}

const BORROWERS: Borrower[] = [
  { id: "B-01", name: "Apex Roofing LLC",    industry: "Construction",  loanId: "LON-1041", loanAmount: 85000,  outstanding: 78200,  creditScore: 720, since: "Jun 2026", status: "CURRENT"  },
  { id: "B-02", name: "Nova Cleaning Co.",   industry: "Services",      loanId: "LON-1039", loanAmount: 45000,  outstanding: 39150,  creditScore: 695, since: "Jun 2026", status: "CURRENT"  },
  { id: "B-03", name: "Greenfield Nursery",  industry: "Agriculture",   loanId: "LON-1037", loanAmount: 30000,  outstanding: 22500,  creditScore: 710, since: "May 2026", status: "CURRENT"  },
  { id: "B-04", name: "Summit Retail Group", industry: "Retail",        loanId: "LON-1035", loanAmount: 70000,  outstanding: 58333,  creditScore: 735, since: "May 2026", status: "CURRENT"  },
  { id: "B-05", name: "Blue Star Logistics", industry: "Logistics",     loanId: "LON-1031", loanAmount: 120000, outstanding: 105000, creditScore: 668, since: "Apr 2026", status: "LATE"     },
  { id: "B-06", name: "Tidal Wave Media",    industry: "Media",         loanId: "LON-1028", loanAmount: 25000,  outstanding: 0,      creditScore: 752, since: "Mar 2026", status: "PAID_OFF" },
  { id: "B-07", name: "Harbor Light Cafe",   industry: "Hospitality",   loanId: "LON-1022", loanAmount: 18000,  outstanding: 0,      creditScore: 701, since: "Jan 2026", status: "PAID_OFF" },
];

const STATUS_VARIANT: Record<BorrowerStatus, "success" | "warning" | "default"> = {
  CURRENT:  "success",
  LATE:     "warning",
  PAID_OFF: "default",
};

function ScorePip({ score }: { score: number }) {
  const color = score >= 720 ? "#34d399" : score >= 680 ? "#f59e0b" : "#f87171";
  return (
    <div className="flex items-center justify-end gap-2">
      <span className="text-sm font-semibold tabular-nums" style={{ color }}>{score}</span>
      <div className="h-2 w-2 rounded-full shrink-0" style={{ background: color }} />
    </div>
  );
}

function Avatar({ name }: { name: string }) {
  const initials = name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
  return (
    <div
      className="flex h-9 w-9 items-center justify-center rounded-xl text-xs font-black shrink-0"
      style={{
        background: "color-mix(in srgb, var(--color-accent) 14%, transparent)",
        color: "var(--color-accent)",
      }}
    >
      {initials}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function LenderBorrowersPage() {
  const activeCount = BORROWERS.filter(b => b.status === "CURRENT").length;
  const lateCount   = BORROWERS.filter(b => b.status === "LATE").length;

  const columns: Column<Borrower>[] = [
    {
      key: "name",
      header: "Borrower",
      sortKey: "name",
      cell: b => (
        <div className="flex items-center gap-3">
          <Avatar name={b.name} />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[var(--color-fg)] truncate">{b.name}</p>
            <p className="text-[10px] text-[var(--color-muted)] tabular-nums">{b.loanId} · Since {b.since}</p>
          </div>
        </div>
      ),
    },
    {
      key: "industry",
      header: "Industry",
      sortKey: "industry",
      cell: b => (
        <span
          className="text-[10px] rounded-full px-2 py-0.5 font-medium whitespace-nowrap"
          style={{
            background: "color-mix(in srgb, var(--color-accent) 10%, transparent)",
            color: "var(--color-accent)",
          }}
        >
          {b.industry}
        </span>
      ),
    },
    {
      key: "loanAmount",
      header: "Loan",
      sortKey: "loanAmount",
      align: "right",
      cell: b => <span className="text-sm font-semibold tabular-nums text-[var(--color-fg)]">${b.loanAmount.toLocaleString()}</span>,
    },
    {
      key: "outstanding",
      header: "Outstanding",
      sortKey: "outstanding",
      align: "right",
      cell: b => (
        <span className="text-sm tabular-nums" style={{ color: b.outstanding > 0 ? "var(--color-fg)" : "var(--color-muted)" }}>
          ${b.outstanding.toLocaleString()}
        </span>
      ),
    },
    {
      key: "creditScore",
      header: "Credit",
      sortKey: "creditScore",
      align: "right",
      cell: b => <ScorePip score={b.creditScore} />,
    },
    {
      key: "status",
      header: "Status",
      sortKey: "status",
      align: "right",
      cell: b => <Badge variant={STATUS_VARIANT[b.status]} dot>{b.status.replace("_", " ")}</Badge>,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-fg)]">Borrowers</h1>
        <p className="text-sm text-[var(--color-muted)] mt-0.5">All borrowers in your active loan portfolio</p>
      </div>

      {/* Summary chips */}
      <div className="flex gap-3 flex-wrap">
        <div
          className="flex items-center gap-3 rounded-xl border px-4 py-3"
          style={{ borderColor: "color-mix(in srgb, var(--color-border) 55%, transparent)", background: "var(--color-surface)" }}
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl"
            style={{ background: "color-mix(in srgb, var(--color-accent) 14%, transparent)" }}>
            <Users size={15} style={{ color: "var(--color-accent)" }} />
          </div>
          <div>
            <p className="text-xl font-bold text-[var(--color-fg)] tabular-nums leading-none">{BORROWERS.length}</p>
            <p className="text-xs text-[var(--color-muted)] mt-0.5">Total Borrowers</p>
          </div>
        </div>
        <div
          className="flex items-center gap-3 rounded-xl border px-4 py-3"
          style={{ borderColor: "color-mix(in srgb, var(--color-border) 55%, transparent)", background: "var(--color-surface)" }}
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl"
            style={{ background: "color-mix(in srgb, #34d399 14%, transparent)" }}>
            <Users size={15} style={{ color: "#34d399" }} />
          </div>
          <div>
            <p className="text-xl font-bold text-[var(--color-fg)] tabular-nums leading-none">{activeCount}</p>
            <p className="text-xs text-[var(--color-muted)] mt-0.5">Active Borrowers</p>
          </div>
        </div>
        {lateCount > 0 && (
          <div
            className="flex items-center gap-3 rounded-xl border px-4 py-3"
            style={{ borderColor: "rgba(245,158,11,0.3)", background: "rgba(245,158,11,0.05)" }}
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl"
              style={{ background: "color-mix(in srgb, #f59e0b 14%, transparent)" }}>
              <AlertCircle size={15} style={{ color: "#f59e0b" }} />
            </div>
            <div>
              <p className="text-xl font-bold tabular-nums leading-none" style={{ color: "#f59e0b" }}>{lateCount}</p>
              <p className="text-xs text-[var(--color-muted)] mt-0.5">Late on Payment</p>
            </div>
          </div>
        )}
      </div>

      {/* Borrower table */}
      <DataTable
        columns={columns}
        data={BORROWERS}
        keyExtractor={b => b.id}
        searchPlaceholder="Search borrower or industry…"
        defaultSort={{ key: "name", dir: "asc" }}
        emptyState="No borrowers match your search"
      />
    </div>
  );
}