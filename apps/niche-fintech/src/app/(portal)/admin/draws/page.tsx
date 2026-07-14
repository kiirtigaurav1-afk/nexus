"use client";

import { useEffect, useState } from "react";
import {
  Badge, Button, DataTable, Select, FormField, Modal,
  PageLoader, EmptyState,
} from "@nexus/ui";
import { apiFetch } from "@/lib/api";
import type { Column } from "@nexus/ui";
import { ArrowUpCircle, Clock, CheckCircle } from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Draw { id: string; loanId: string; amount: number; status: string; requestedAt: string }
interface Loan { id: string; amount: number; purpose: string; draws: Draw[] }

const STATUS_VARIANT: Record<string, any> = {
  PENDING: "warning", APPROVED: "info", FUNDED: "success",
};

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AdminDrawsPage() {
  const [loans,     setLoans]     = useState<Loan[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [selected,  setSelected]  = useState<Draw | null>(null);
  const [newStatus, setNewStatus] = useState("");
  const [saving,    setSaving]    = useState(false);

  const load = () => {
    apiFetch<{ data: Loan[] }>("/fintech/loans")
      .then(r => setLoans(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const allDraws: (Draw & { loanPurpose: string })[] = loans.flatMap(l =>
    (l.draws ?? []).map(d => ({ ...d, loanPurpose: l.purpose }))
  );

  const pendingDraws  = allDraws.filter(d => d.status === "PENDING").length;
  const approvedDraws = allDraws.filter(d => d.status === "APPROVED").length;
  const fundedDraws   = allDraws.filter(d => d.status === "FUNDED").length;
  const totalAmt      = allDraws.reduce((s, d) => s + d.amount, 0);

  const handleUpdate = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await apiFetch(`/fintech/draws/${selected.id}/status`, {
        method: "PATCH",
        body: { status: newStatus },
      });
      setSelected(null);
      load();
    } catch (err: any) {
      console.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const columns: Column<Draw & { loanPurpose: string }>[] = [
    {
      key: "loanPurpose",
      header: "Loan",
      cell: r => (
        <div>
          <p className="text-sm font-medium text-[var(--color-fg)] truncate max-w-[200px]">{r.loanPurpose}</p>
          <p className="text-[10px] text-[var(--color-muted)]">
            {new Date(r.requestedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
          </p>
        </div>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      sortKey: "amount",
      align: "right",
      cell: r => <span className="font-semibold tabular-nums text-[var(--color-fg)]">${r.amount.toLocaleString()}</span>,
    },
    {
      key: "status",
      header: "Status",
      sortKey: "status",
      align: "right",
      cell: r => <Badge variant={STATUS_VARIANT[r.status] ?? "default"} dot>{r.status}</Badge>,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-fg)]">Draw Requests</h1>
        <p className="text-sm text-[var(--color-muted)] mt-0.5">Review and approve borrower draw requests</p>
      </div>

      {/* Summary KPIs */}
      {!loading && allDraws.length > 0 && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: "Total Volume", value: `$${(totalAmt / 1000).toFixed(0)}k`, icon: ArrowUpCircle, color: "var(--color-accent)" },
            { label: "Pending",      value: pendingDraws,                          icon: Clock,         color: "#f59e0b" },
            { label: "Approved",     value: approvedDraws,                         icon: CheckCircle,   color: "#60a5fa" },
            { label: "Funded",       value: fundedDraws,                           icon: CheckCircle,   color: "#34d399" },
          ].map(k => (
            <div
              key={k.label}
              className="flex items-center gap-4 rounded-xl border p-4"
              style={{ borderColor: "color-mix(in srgb, var(--color-border) 55%, transparent)", background: "var(--color-surface)" }}
            >
              <div
                className="flex h-10 w-10 items-center justify-center rounded-xl shrink-0"
                style={{ background: `color-mix(in srgb, ${k.color} 14%, transparent)` }}
              >
                <k.icon size={16} strokeWidth={2} />
              </div>
              <div>
                <p className="text-xl font-bold text-[var(--color-fg)] tabular-nums leading-none">{k.value}</p>
                <p className="text-xs text-[var(--color-muted)] mt-0.5">{k.label}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Table */}
      {loading ? (
        <PageLoader />
      ) : allDraws.length === 0 ? (
        <EmptyState icon="📤" title="No draw requests" description="Draw requests from borrowers will appear here." />
      ) : (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-[var(--color-fg)]">All Draw Requests</h2>
            <span className="text-xs text-[var(--color-muted)]">{allDraws.length} total</span>
          </div>
          <DataTable
            columns={columns}
            data={allDraws}
            keyExtractor={r => r.id}
            onRowClick={r => { setSelected(r); setNewStatus(r.status); }}
            searchable
            searchPlaceholder="Search by loan…"
            defaultSort={{ key: "amount", dir: "desc" }}
          />
        </div>
      )}

      {/* Status update modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title="Update Draw Status" size="sm">
        {selected && (
          <div className="flex flex-col gap-5">
            <div
              className="rounded-xl border p-4 flex items-center justify-between"
              style={{ borderColor: "color-mix(in srgb, var(--color-border) 55%, transparent)", background: "var(--color-bg)" }}
            >
              <div>
                <p className="text-xs text-[var(--color-muted)]">Draw Amount</p>
                <p className="text-xl font-bold text-[var(--color-fg)] tabular-nums">${selected.amount.toLocaleString()}</p>
              </div>
              <Badge variant={STATUS_VARIANT[selected.status] ?? "default"} dot>{selected.status}</Badge>
            </div>
            <FormField label="New Status">
              <Select
                value={newStatus}
                onChange={e => setNewStatus(e.target.value)}
                options={["PENDING", "APPROVED", "FUNDED"].map(s => ({ value: s, label: s }))}
              />
            </FormField>
            <div className="flex gap-3">
              <Button variant="ghost" className="flex-1" onClick={() => setSelected(null)}>Cancel</Button>
              <Button loading={saving} className="flex-1" onClick={handleUpdate}>Save Changes</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}