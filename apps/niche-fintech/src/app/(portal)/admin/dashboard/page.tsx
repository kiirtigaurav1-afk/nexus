"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, Badge, DataTable, PageLoader } from "@nexus/ui";
import { apiFetch } from "@/lib/api";
import { useAuthStore } from "@nexus/auth";
import {
  Briefcase, Clock, CheckCircle, ArrowUpCircle,
  TrendingUp, DollarSign,
} from "lucide-react";
import type { Column } from "@nexus/ui";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Draw { id: string; amount: number; status: string; requestedAt: string }
interface Loan {
  id: string;
  borrowerUserId: string;
  amount: number;
  purpose: string;
  status: string;
  createdAt: string;
  draws: Draw[];
}

// ─── Static data (visual richness) ───────────────────────────────────────────

const MONTHLY_VOLUME = [
  { month: "Jan", vol: 62 },
  { month: "Feb", vol: 74 },
  { month: "Mar", vol: 68 },
  { month: "Apr", vol: 88 },
  { month: "May", vol: 95 },
  { month: "Jun", vol: 84 },
  { month: "Jul", vol: 110 },
];

const ACTIVITY = [
  { time: "2 min ago",  msg: "APP-2041 — Apex Roofing LLC moved to Underwriting",   type: "info"    },
  { time: "18 min ago", msg: "APP-2040 — Blue Star Logistics docs requested",        type: "warn"    },
  { time: "1 hr ago",   msg: "APP-2039 — Nova Cleaning Co. approved for $45,000",   type: "success" },
  { time: "2 hr ago",   msg: "Broker D-1041 — Smith Financial submitted new deal",  type: "info"    },
  { time: "3 hr ago",   msg: "APP-2037 — Greenfield Nursery funded $30,000",        type: "success" },
];

const STATUS_VARIANT: Record<string, "warning" | "info" | "success" | "default" | "danger"> = {
  PENDING: "warning", APPROVED: "info", FUNDED: "success", CLOSED: "default", REJECTED: "danger",
};

const STATUS_COLOR: Record<string, string> = {
  PENDING:  "var(--color-accent)",
  APPROVED: "#60a5fa",
  FUNDED:   "#34d399",
  CLOSED:   "var(--color-muted)",
  REJECTED: "#f87171",
};

const maxVol = Math.max(...MONTHLY_VOLUME.map(m => m.vol));

// ─── KPI icon chip ────────────────────────────────────────────────────────────

function KpiChip({
  bg, icon: Icon,
}: { bg: string; icon: React.ComponentType<{ size?: number; strokeWidth?: number }> }) {
  return (
    <div
      className="flex h-8 w-8 items-center justify-center rounded-lg shrink-0"
      style={{ background: bg }}
    >
      <Icon size={14} strokeWidth={2} />
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AdminDashboard() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const { firstName } = useAuthStore();

  useEffect(() => {
    apiFetch<{ data: Loan[] }>("/fintech/loans")
      .then(r => setLoans(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const totalPortfolio = loans.filter(l => l.status === "FUNDED").reduce((s, l) => s + l.amount, 0);
  const pending        = loans.filter(l => l.status === "PENDING").length;
  const funded         = loans.filter(l => l.status === "FUNDED").length;
  const approved       = loans.filter(l => l.status === "APPROVED").length;
  const allDraws       = loans.flatMap(l => l.draws ?? []);
  const pendingDraws   = allDraws.filter(d => d.status === "PENDING").length;

  const totalClosed = loans.filter(l => ["FUNDED", "APPROVED", "CLOSED"].includes(l.status)).length;
  const approvalRate = loans.length
    ? Math.round((totalClosed / loans.length) * 100)
    : 71;

  const statusGroups = ["PENDING", "APPROVED", "FUNDED", "CLOSED", "REJECTED"].map(s => ({
    status: s,
    count:  loans.filter(l => l.status === s).length,
    pct:    loans.length ? Math.round((loans.filter(l => l.status === s).length / loans.length) * 100) : 0,
  }));

  const kpis = [
    {
      label: "Portfolio Value",
      value: totalPortfolio ? `$${(totalPortfolio / 1000).toFixed(0)}k` : "$0",
      sub:   "Active funded loans",
      positive: true,
      icon: Briefcase,
      iconBg: "color-mix(in srgb, var(--color-accent) 14%, transparent)",
    },
    {
      label: "Pending Review",
      value: pending,
      sub:   pending === 0 ? "All clear" : `${pending} need action`,
      positive: pending === 0,
      icon: Clock,
      iconBg: "color-mix(in srgb, #f59e0b 14%, transparent)",
    },
    {
      label: "Approved",
      value: approved,
      sub:   "Ready to fund",
      positive: approved > 0,
      icon: CheckCircle,
      iconBg: "color-mix(in srgb, #60a5fa 14%, transparent)",
    },
    {
      label: "Funded Loans",
      value: funded,
      sub:   "Total disbursed",
      positive: true,
      icon: ArrowUpCircle,
      iconBg: "color-mix(in srgb, #34d399 14%, transparent)",
    },
    {
      label: "Approval Rate",
      value: `${approvalRate}%`,
      sub:   "+3.2% vs last month",
      positive: true,
      icon: TrendingUp,
      iconBg: "color-mix(in srgb, var(--color-accent) 14%, transparent)",
    },
    {
      label: "Revenue MTD",
      value: "$68K",
      sub:   "Interest + fees",
      positive: true,
      icon: DollarSign,
      iconBg: "color-mix(in srgb, #a78bfa 14%, transparent)",
    },
  ];

  const recentColumns: Column<Loan>[] = [
    {
      key: "purpose",
      header: "Purpose",
      cell: r => <span className="font-medium text-[var(--color-fg)] truncate max-w-[160px] block">{r.purpose}</span>,
    },
    {
      key: "amount",
      header: "Amount",
      cell: r => <span className="font-semibold tabular-nums">${r.amount.toLocaleString()}</span>,
    },
    {
      key: "status",
      header: "Status",
      cell: r => <Badge variant={STATUS_VARIANT[r.status] ?? "default"} dot>{r.status}</Badge>,
    },
    {
      key: "draws",
      header: "Draws",
      cell: r => <span className="text-sm text-[var(--color-muted)]">{(r.draws ?? []).length}</span>,
    },
    {
      key: "date",
      header: "Date",
      cell: r => (
        <span className="text-xs text-[var(--color-muted)] tabular-nums">
          {new Date(r.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
        </span>
      ),
    },
  ];

  if (loading) return <PageLoader />;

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

      {/* KPI grid — 3 cols on mobile, 6 on lg */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {kpis.map(k => (
          <div
            key={k.label}
            className="flex flex-col gap-3 rounded-xl border p-4"
            style={{ borderColor: "color-mix(in srgb, var(--color-border) 55%, transparent)", background: "var(--color-surface)" }}
          >
            <div className="flex items-start justify-between">
              <div
                className="flex h-8 w-8 items-center justify-center rounded-lg shrink-0"
                style={{ background: k.iconBg }}
              >
                <k.icon size={14} strokeWidth={2} />
              </div>
            </div>
            <div>
              <p className="text-2xl font-bold text-[var(--color-fg)] tabular-nums leading-none">{k.value}</p>
              <p className="text-xs font-medium text-[var(--color-muted)] mt-1 leading-tight">{k.label}</p>
              <p className="text-[11px] mt-0.5 leading-tight" style={{ color: k.positive ? "#34d399" : "#f87171" }}>
                {k.sub}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Middle 3-column section */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* Loan Status Funnel — from API */}
        <Card className="flex flex-col gap-4">
          <CardHeader>
            <CardTitle>Loan Pipeline</CardTitle>
          </CardHeader>
          {loans.length === 0 ? (
            <p className="text-sm text-[var(--color-muted)] text-center py-4">No loans yet</p>
          ) : (
            <div className="flex flex-col gap-3">
              {statusGroups.filter(g => g.count > 0).map(g => (
                <div key={g.status}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium" style={{ color: STATUS_COLOR[g.status] }}>
                      {g.status}
                    </span>
                    <span className="text-[var(--color-muted)] tabular-nums">
                      {g.count} · {g.pct}%
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "color-mix(in srgb, var(--color-border) 60%, transparent)" }}>
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${g.pct}%`, backgroundColor: STATUS_COLOR[g.status] }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="border-t border-[var(--color-border)] pt-3 mt-auto">
            <p className="text-xs text-[var(--color-muted)]">
              Total applications: <span className="font-semibold text-[var(--color-fg)]">{loans.length}</span>
            </p>
          </div>
        </Card>

        {/* Monthly Volume — static bar chart */}
        <Card className="flex flex-col gap-4">
          <CardHeader>
            <CardTitle>Monthly Volume ($K)</CardTitle>
          </CardHeader>
          <div className="flex items-end gap-2 flex-1" style={{ minHeight: 96 }}>
            {MONTHLY_VOLUME.map(m => (
              <div key={m.month} className="flex flex-1 flex-col items-center gap-1">
                <div
                  className="w-full rounded-t transition-all"
                  style={{
                    height:  `${(m.vol / maxVol) * 96}px`,
                    background: "var(--color-accent)",
                    opacity: 0.45 + (m.vol / maxVol) * 0.55,
                  }}
                />
                <span className="text-[10px] text-[var(--color-muted)]">{m.month}</span>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-[var(--color-muted)]">Funded amount by month — 2026</p>
        </Card>

        {/* Activity Feed — static */}
        <Card className="flex flex-col gap-4">
          <CardHeader>
            <CardTitle>Activity Feed</CardTitle>
          </CardHeader>
          <div className="flex flex-col gap-3 flex-1">
            {ACTIVITY.map((a, i) => (
              <div key={i} className="flex items-start gap-3">
                <div
                  className="mt-0.5 h-2 w-2 rounded-full shrink-0"
                  style={{
                    background:
                      a.type === "success" ? "#34d399" :
                      a.type === "warn"    ? "#f59e0b" :
                                             "var(--color-accent)",
                  }}
                />
                <div>
                  <p className="text-xs text-[var(--color-fg)] leading-relaxed">{a.msg}</p>
                  <p className="text-[10px] text-[var(--color-muted)] mt-0.5">{a.time}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Recent applications table */}
      <Card noPad className="flex flex-col">
        <CardHeader className="px-5 pt-5 pb-0">
          <div className="flex items-center justify-between">
            <CardTitle>Recent Applications</CardTitle>
            <a href="/admin/loans" className="text-xs text-[var(--color-accent)] hover:underline">View all →</a>
          </div>
        </CardHeader>
        <div className="flex-1 mt-3">
          <DataTable
            columns={recentColumns}
            data={loans.slice(0, 8)}
            keyExtractor={r => r.id}
            emptyState="No loan applications yet"
          />
        </div>
      </Card>

      {/* Draw activity */}
      {allDraws.length > 0 && (
        <Card noPad>
          <CardHeader className="px-5 pt-5 pb-0">
            <div className="flex items-center justify-between">
              <CardTitle>Recent Draw Activity</CardTitle>
              <a href="/admin/draws" className="text-xs text-[var(--color-accent)] hover:underline">View all →</a>
            </div>
          </CardHeader>
          <div className="mt-3">
            <DataTable
              columns={[
                { key: "amount", header: "Amount",    cell: r => <span className="font-semibold">${r.amount.toLocaleString()}</span> },
                { key: "status", header: "Status",    cell: r => <Badge variant={STATUS_VARIANT[r.status] ?? "default"} dot>{r.status}</Badge> },
                { key: "date",   header: "Requested", cell: r => <span className="text-xs text-[var(--color-muted)]">{new Date(r.requestedAt).toLocaleDateString()}</span> },
              ]}
              data={allDraws.slice(0, 5)}
              keyExtractor={r => r.id}
            />
          </div>
        </Card>
      )}
    </div>
  );
}