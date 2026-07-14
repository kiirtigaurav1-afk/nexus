"use client";

import { useEffect, useState } from "react";
import { Badge, Button, DataTable, Drawer, Input, PageLoader, EmptyState } from "@nexus/ui";
import { apiFetch } from "@/lib/api";
import type { Column } from "@nexus/ui";

interface Draw { id: string; amount: number; status: string; requestedAt: string }
interface Loan {
  id: string;
  borrowerUserId: string;
  amount: number;
  purpose: string;
  status: string;
  interestRate?: number;
  termMonths?: number;
  createdAt: string;
  approvedAt?: string;
  fundedAt?: string;
  draws: Draw[];
}

const STATUSES = ["PENDING", "APPROVED", "FUNDED", "CLOSED", "REJECTED"];
const STATUS_VARIANT: Record<string, "warning" | "info" | "success" | "default" | "danger"> = {
  PENDING: "warning", APPROVED: "info", FUNDED: "success", CLOSED: "default", REJECTED: "danger",
};

const FILTERS = ["ALL", ...STATUSES];

export default function AdminLoansPage() {
  const [loans, setLoans]     = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Loan | null>(null);
  const [newStatus, setNewStatus] = useState("");
  const [notes, setNotes]     = useState("");
  const [saving, setSaving]   = useState(false);
  const [filter, setFilter]   = useState("ALL");

  const load = () => {
    apiFetch<{ data: Loan[] }>("/fintech/loans")
      .then((r) => setLoans(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleUpdate = async () => {
    if (!selected || !newStatus) return;
    setSaving(true);
    try {
      await apiFetch(`/fintech/loans/${selected.id}/status`, {
        method: "PATCH",
        body: { status: newStatus, ...(notes && { notes }) },
      });
      setSelected(null);
      load();
    } catch (err: any) {
      console.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const filtered = filter === "ALL" ? loans : loans.filter((l) => l.status === filter);

  const columns: Column<Loan>[] = [
    {
      key: "purpose",
      header: "Purpose",
      cell: (r) => (
        <div>
          <p className="font-medium text-[var(--color-fg)] text-sm truncate max-w-[200px]">{r.purpose}</p>
          <p className="text-xs text-[var(--color-muted)] mt-0.5 tabular-nums">#{r.id.slice(-6).toUpperCase()}</p>
        </div>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      cell: (r) => (
        <span className="font-semibold tabular-nums text-[var(--color-fg)]">
          ${r.amount.toLocaleString()}
        </span>
      ),
    },
    {
      key: "terms",
      header: "Rate / Term",
      cell: (r) => (
        <span className="text-sm text-[var(--color-muted)]">
          {r.interestRate ? `${r.interestRate}% · ${r.termMonths}mo` : "—"}
        </span>
      ),
    },
    {
      key: "draws",
      header: "Draws",
      cell: (r) => (
        <span className="rounded-full px-2.5 py-0.5 text-xs font-semibold bg-[var(--color-accent)]/10 text-[var(--color-accent)]">
          {(r.draws ?? []).length}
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
      header: "Applied",
      cell: (r) => (
        <span className="text-xs text-[var(--color-muted)] tabular-nums">
          {new Date(r.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "2-digit" })}
        </span>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-fg)]">Loan Applications</h1>
        <p className="text-sm text-[var(--color-muted)] mt-0.5">Review and update loan statuses</p>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1.5 flex-wrap">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={[
              "rounded-lg px-3 py-1.5 text-xs font-semibold transition-all",
              filter === f
                ? "bg-[var(--color-accent)] text-[var(--color-accent-fg)]"
                : "bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-muted)] hover:text-[var(--color-fg)]",
            ].join(" ")}
          >
            {f}{f !== "ALL" && ` (${loans.filter((l) => l.status === f).length})`}
          </button>
        ))}
      </div>

      {/* Table */}
      {loading ? (
        <PageLoader />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="📄"
          title={filter === "ALL" ? "No loan applications yet" : `No ${filter} loans`}
          description="Applications will appear here once submitted by borrowers."
        />
      ) : (
        <DataTable
          columns={columns}
          data={filtered}
          keyExtractor={(r) => r.id}
          onRowClick={(r) => { setSelected(r); setNewStatus(r.status); setNotes(""); }}
        />
      )}

      {/* Loan detail drawer */}
      <Drawer
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected ? `Loan #${selected.id.slice(-6).toUpperCase()}` : ""}
      >
        {selected && (
          <div className="flex flex-col gap-5">
            {/* Details grid */}
            <div className="rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] p-4">
              <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                {[
                  ["Purpose",    selected.purpose],
                  ["Amount",     `$${selected.amount.toLocaleString()}`],
                  ["Rate",       selected.interestRate ? `${selected.interestRate}%` : "—"],
                  ["Term",       selected.termMonths ? `${selected.termMonths} months` : "—"],
                  ["Applied",    new Date(selected.createdAt).toLocaleDateString()],
                  ["Draws",      String((selected.draws ?? []).length)],
                ].map(([k, v]) => (
                  <div key={k}>
                    <p className="text-[10px] uppercase tracking-wider text-[var(--color-muted)] font-semibold">{k}</p>
                    <p className="text-[var(--color-fg)] font-medium mt-0.5">{v}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Current status */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-[var(--color-muted)]">Current status:</span>
              <Badge variant={STATUS_VARIANT[selected.status] ?? "default"} dot>{selected.status}</Badge>
            </div>

            {/* Status update */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-[var(--color-muted)] uppercase tracking-wide">
                Update Status
              </label>
              <div className="grid grid-cols-3 gap-2">
                {STATUSES.map((s) => (
                  <button
                    key={s}
                    onClick={() => setNewStatus(s)}
                    className={[
                      "rounded-lg border py-2 text-xs font-semibold transition-all",
                      newStatus === s
                        ? "border-[var(--color-accent)] bg-[var(--color-accent)]/15 text-[var(--color-accent)]"
                        : "border-[var(--color-border)] text-[var(--color-muted)] hover:border-[var(--color-fg)]/30 hover:text-[var(--color-fg)]",
                    ].join(" ")}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Notes */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-[var(--color-muted)] uppercase tracking-wide">
                Notes (optional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                placeholder="Add a note about this decision..."
                className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm text-[var(--color-fg)] placeholder:text-[var(--color-muted)] outline-none resize-none focus:ring-1 focus:ring-[var(--color-accent)]"
              />
            </div>

            {/* Draw history */}
            {(selected.draws ?? []).length > 0 && (
              <div className="flex flex-col gap-2">
                <p className="text-xs font-semibold text-[var(--color-muted)] uppercase tracking-wide">Draw History</p>
                <div className="flex flex-col gap-2">
                  {selected.draws.map((d) => (
                    <div key={d.id} className="flex items-center justify-between rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm">
                      <span className="font-medium text-[var(--color-fg)]">${d.amount.toLocaleString()}</span>
                      <Badge variant={STATUS_VARIANT[d.status] ?? "default"} dot>{d.status}</Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <Button
              loading={saving}
              onClick={handleUpdate}
              disabled={!newStatus || newStatus === selected.status}
            >
              Update Status
            </Button>
          </div>
        )}
      </Drawer>
    </div>
  );
}