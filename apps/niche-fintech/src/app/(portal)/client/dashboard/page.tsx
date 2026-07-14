"use client";

import { useEffect, useState } from "react";
import { StatCard, Card, CardHeader, CardTitle, Badge, Button, DataTable, PageLoader, type Column } from "@nexus/ui";
import { apiFetch } from "@/lib/api";
import { useAuthStore } from "@nexus/auth";
import { useRouter } from "next/navigation";
import { Briefcase, CreditCard, ArrowUpCircle } from "lucide-react";

interface Draw  { id: string; amount: number; status: string; requestedAt: string }
interface Loan  { id: string; amount: number; purpose: string; status: string; createdAt: string; draws: Draw[] }

const STATUS_VARIANT: Record<string, "warning" | "info" | "success" | "default" | "danger"> = {
  PENDING: "warning", APPROVED: "info", FUNDED: "success", CLOSED: "default", REJECTED: "danger",
};

const LOAN_STATUS_STEPS = ["PENDING", "APPROVED", "FUNDED", "CLOSED"];

function LoanTimeline({ status }: { status: string }) {
  const currentIdx = LOAN_STATUS_STEPS.indexOf(status);
  const rejected   = status === "REJECTED";
  return (
    <div className="flex items-center gap-1 mt-3">
      {LOAN_STATUS_STEPS.map((step, i) => {
        const done   = !rejected && i <= currentIdx;
        const active = !rejected && i === currentIdx;
        return (
          <div key={step} className="flex items-center gap-1 flex-1">
            <div className={[
              "flex-1 h-1 rounded-full",
              i === 0 ? "hidden" : done ? "bg-[var(--color-accent)]" : "bg-white/10",
            ].join(" ")} />
            <div className={[
              "h-2.5 w-2.5 rounded-full shrink-0 transition-all",
              done  ? "bg-[var(--color-accent)]" : "bg-white/15",
              active ? "ring-2 ring-[var(--color-accent)]/40 ring-offset-1 ring-offset-[var(--color-surface)]" : "",
            ].join(" ")} />
            {i === LOAN_STATUS_STEPS.length - 1 && (
              <div className="flex-1 h-1 rounded-full hidden" />
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function ClientDashboard() {
  const [loans, setLoans]     = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { firstName } = useAuthStore();

  useEffect(() => {
    apiFetch<{ data: Loan[] }>("/fintech/loans")
      .then((r) => setLoans(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const totalApplied  = loans.reduce((s, l) => s + l.amount, 0);
  const fundedLoan    = loans.find((l) => l.status === "FUNDED");
  const pendingDraws  = loans.flatMap((l) => l.draws ?? []).filter((d) => d.status === "PENDING").length;
  const activeApp     = loans.find((l) => l.status === "PENDING" || l.status === "APPROVED");

  const recentColumns: Column<Loan>[] = [
    {
      key: "purpose",
      header: "Purpose",
      cell: (r) => <span className="font-medium text-[var(--color-fg)] text-sm">{r.purpose}</span>,
    },
    {
      key: "amount",
      header: "Amount",
      cell: (r) => <span className="font-semibold tabular-nums text-[var(--color-accent)]">${r.amount.toLocaleString()}</span>,
    },
    {
      key: "status",
      header: "Status",
      cell: (r) => <Badge variant={STATUS_VARIANT[r.status] ?? "default"} dot>{r.status}</Badge>,
    },
    {
      key: "date",
      header: "Applied",
      cell: (r) => <span className="text-xs text-[var(--color-muted)]">{new Date(r.createdAt).toLocaleDateString()}</span>,
    },
  ];

  if (loading) return <PageLoader />;

  return (
    <div className="flex flex-col gap-6">
      {/* Greeting */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <p className="text-sm text-[var(--color-muted)]">
            {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
          </p>
          <h1 className="text-2xl font-bold text-[var(--color-fg)] mt-0.5">
            Hello, {firstName ?? "there"} 👋
          </h1>
        </div>
        <Button size="sm" onClick={() => router.push("/client/loans")}>
          + New Application
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Total Applied"
          value={`$${totalApplied.toLocaleString()}`}
          icon={<Briefcase size={15} />}
        />
        <StatCard
          label="Active Loan"
          value={fundedLoan ? `$${fundedLoan.amount.toLocaleString()}` : "—"}
          icon={<CreditCard size={15} />}
          delta={fundedLoan ? "Currently funded" : "No active loan"}
          deltaPositive={!!fundedLoan}
        />
        <StatCard
          label="Pending Draws"
          value={pendingDraws}
          icon={<ArrowUpCircle size={15} />}
          delta={pendingDraws > 0 ? "Awaiting approval" : "All processed"}
          deltaPositive={pendingDraws === 0}
        />
      </div>

      {/* Active application status */}
      {activeApp && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Application in Progress</CardTitle>
              <Badge variant={STATUS_VARIANT[activeApp.status]} dot>{activeApp.status}</Badge>
            </div>
          </CardHeader>
          <div className="mt-2">
            <div className="flex items-center justify-between text-sm mb-1">
              <span className="text-[var(--color-muted)]">{activeApp.purpose}</span>
              <span className="font-semibold tabular-nums text-[var(--color-fg)]">${activeApp.amount.toLocaleString()}</span>
            </div>
            <LoanTimeline status={activeApp.status} />
            <div className="flex justify-between text-[10px] text-[var(--color-muted)] mt-1.5">
              {LOAN_STATUS_STEPS.map((s) => <span key={s}>{s}</span>)}
            </div>
          </div>
        </Card>
      )}

      {/* Funded loan — quick draw access */}
      {fundedLoan && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Active Credit Line</CardTitle>
              <Badge variant="success" dot>FUNDED</Badge>
            </div>
          </CardHeader>
          <div className="mt-2 flex items-end justify-between gap-4 flex-wrap">
            <div>
              <p className="text-xs text-[var(--color-muted)]">{fundedLoan.purpose}</p>
              <p className="text-3xl font-black text-[var(--color-accent)] tabular-nums mt-1">
                ${fundedLoan.amount.toLocaleString()}
              </p>
              <p className="text-xs text-[var(--color-muted)] mt-1">
                {(fundedLoan.draws ?? []).length} draw{(fundedLoan.draws ?? []).length !== 1 ? "s" : ""} made
              </p>
            </div>
            <Button size="sm" onClick={() => router.push("/client/draws")}>
              Request Draw →
            </Button>
          </div>
        </Card>
      )}

      {/* Loan history */}
      <Card noPad>
        <CardHeader className="px-5 pt-5 pb-0">
          <div className="flex items-center justify-between">
            <CardTitle>My Applications</CardTitle>
            <a href="/client/loans" className="text-xs text-[var(--color-accent)] hover:underline">
              View all →
            </a>
          </div>
        </CardHeader>
        <div className="mt-3">
          {loans.length === 0 ? (
            <div className="px-5 pb-5">
              <p className="text-sm text-[var(--color-muted)]">No applications yet.</p>
              <Button size="sm" className="mt-3" onClick={() => router.push("/client/loans")}>
                Apply Now
              </Button>
            </div>
          ) : (
            <DataTable
              columns={recentColumns}
              data={loans.slice(0, 5)}
              keyExtractor={(r) => r.id}
            />
          )}
        </div>
      </Card>
    </div>
  );
}