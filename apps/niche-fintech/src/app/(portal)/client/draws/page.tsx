"use client";

import { useEffect, useState } from "react";
import { Badge, Button, DataTable, Drawer, PageLoader, EmptyState, Card } from "@nexus/ui";
import { useForm } from "react-hook-form";
import { apiFetch } from "@/lib/api";
import type { Column } from "@nexus/ui";

interface Draw { id: string; loanId: string; amount: number; status: string; requestedAt: string }
interface Loan { id: string; amount: number; purpose: string; status: string; draws: Draw[] }

interface DrawForm { amount: number }

const STATUS_VARIANT: Record<string, "warning" | "info" | "success" | "default"> = {
  PENDING: "warning", APPROVED: "info", FUNDED: "success",
};

export default function ClientDrawsPage() {
  const [loans, setLoans]     = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);
  const [requesting, setRequesting]     = useState(false);
  const [error, setError]               = useState<string | null>(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<DrawForm>();

  const load = () => {
    apiFetch<{ data: Loan[] }>("/fintech/loans")
      .then((r) => setLoans(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const fundedLoans = loans.filter((l) => l.status === "FUNDED");
  const allDraws: (Draw & { loanPurpose: string })[] = loans.flatMap((l) =>
    (l.draws ?? []).map((d) => ({ ...d, loanPurpose: l.purpose }))
  );

  const onRequest = async (data: DrawForm) => {
    if (!selectedLoan) return;
    setRequesting(true);
    setError(null);
    try {
      await apiFetch("/fintech/draws", {
        method: "POST",
        body: { loanId: selectedLoan.id, amount: Number(data.amount) },
      });
      reset();
      setSelectedLoan(null);
      load();
    } catch (err: any) {
      setError(err.message ?? "Request failed");
    } finally {
      setRequesting(false);
    }
  };

  const columns: Column<Draw & { loanPurpose: string }>[] = [
    {
      key: "loan",
      header: "Loan",
      cell: (r) => (
        <span className="font-medium text-[var(--color-fg)] text-sm">{r.loanPurpose}</span>
      ),
    },
    {
      key: "amount",
      header: "Draw Amount",
      cell: (r) => (
        <span className="font-semibold tabular-nums text-[var(--color-accent)]">
          ${r.amount.toLocaleString()}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (r) => <Badge variant={STATUS_VARIANT[r.status] ?? "default"} dot>{r.status}</Badge>,
    },
    {
      key: "date",
      header: "Requested",
      cell: (r) => (
        <span className="text-xs text-[var(--color-muted)] tabular-nums">
          {new Date(r.requestedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
        </span>
      ),
    },
  ];

  if (loading) return <PageLoader />;

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-fg)]">Draw Requests</h1>
        <p className="text-sm text-[var(--color-muted)] mt-0.5">
          Request funds from your approved line of credit
        </p>
      </div>

      {/* Funded loans – click to request draw */}
      {fundedLoans.length > 0 && (
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)] mb-3">
            Active Credit Lines — Click to Request a Draw
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {fundedLoans.map((l) => (
              <button
                key={l.id}
                onClick={() => { setSelectedLoan(l); setError(null); reset(); }}
                className="text-left rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 hover:border-[var(--color-accent)]/50 transition-all group"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-[var(--color-fg)] text-sm">{l.purpose}</p>
                    <p className="text-2xl font-bold text-[var(--color-accent)] mt-1 tabular-nums">
                      ${l.amount.toLocaleString()}
                    </p>
                    <p className="text-xs text-[var(--color-muted)] mt-1">
                      {(l.draws ?? []).length} draw{(l.draws ?? []).length !== 1 ? "s" : ""} made
                    </p>
                  </div>
                  <Badge variant="success" dot>FUNDED</Badge>
                </div>
                <p className="text-xs text-[var(--color-accent)] mt-3 group-hover:underline">
                  Request draw →
                </p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Draw history */}
      {allDraws.length === 0 ? (
        <EmptyState
          icon="↑"
          title="No draw requests yet"
          description={
            fundedLoans.length === 0
              ? "You need a funded loan before you can request draws."
              : "Click an active credit line above to request your first draw."
          }
        />
      ) : (
        <Card noPad>
          <div className="px-5 pt-5 pb-3">
            <h2 className="text-sm font-semibold text-[var(--color-fg)]">Draw History</h2>
          </div>
          <DataTable
            columns={columns}
            data={allDraws}
            keyExtractor={(r) => r.id}
          />
        </Card>
      )}

      {/* Request draw drawer */}
      <Drawer
        open={!!selectedLoan}
        onClose={() => { setSelectedLoan(null); setError(null); reset(); }}
        title={selectedLoan ? `Request Draw — ${selectedLoan.purpose}` : ""}
      >
        {selectedLoan && (
          <div className="flex flex-col gap-5">
            {/* Loan summary */}
            <div className="rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] p-4">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs text-[var(--color-muted)]">Credit Line</p>
                  <p className="text-lg font-bold text-[var(--color-fg)] tabular-nums">
                    ${selectedLoan.amount.toLocaleString()}
                  </p>
                </div>
                <Badge variant="success" dot>FUNDED</Badge>
              </div>
              <p className="text-xs text-[var(--color-muted)] mt-2">
                {(selectedLoan.draws ?? []).length} previous draw{(selectedLoan.draws ?? []).length !== 1 ? "s" : ""}
              </p>
            </div>

            <form onSubmit={handleSubmit(onRequest)} className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-[var(--color-muted)] uppercase tracking-wide">
                  Draw Amount ($)
                </label>
                <input
                  type="number"
                  placeholder="5000"
                  className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 text-sm text-[var(--color-fg)] placeholder:text-[var(--color-muted)] outline-none focus:ring-1 focus:ring-[var(--color-accent)]"
                  {...register("amount", {
                    required: "Amount required",
                    min: { value: 100, message: "Minimum $100" },
                    max: { value: selectedLoan.amount, message: `Max $${selectedLoan.amount.toLocaleString()}` },
                  })}
                />
                {errors.amount && (
                  <p className="text-xs text-red-400">{errors.amount.message}</p>
                )}
              </div>

              {error && (
                <p className="text-sm text-red-400 rounded-lg bg-red-400/10 border border-red-400/20 px-3 py-2">
                  {error}
                </p>
              )}

              <div className="flex gap-3 pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  className="flex-1"
                  onClick={() => { setSelectedLoan(null); reset(); }}
                >
                  Cancel
                </Button>
                <Button type="submit" loading={requesting} className="flex-1">
                  Request Draw
                </Button>
              </div>
            </form>
          </div>
        )}
      </Drawer>
    </div>
  );
}