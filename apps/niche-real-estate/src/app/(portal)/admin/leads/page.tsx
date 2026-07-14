"use client";

import { useEffect, useState } from "react";
import { Badge, Button, DataTable, Drawer, PageLoader, EmptyState } from "@nexus/ui";
import { apiFetch } from "@/lib/api";
import type { Column } from "@nexus/ui";

interface Lead {
  id: string; name: string; email?: string; phone?: string;
  source: string; status: string; budget?: number; preferredType?: string;
  notes?: string; createdAt: string;
}

const STATUSES = ["NEW","CONTACTED","TOURING","OFFER_MADE","UNDER_CONTRACT","CLOSED","LOST"];
const STATUS_VARIANT: Record<string, "warning" | "info" | "success" | "default" | "danger"> = {
  NEW: "info", CONTACTED: "warning", TOURING: "info", OFFER_MADE: "warning",
  UNDER_CONTRACT: "info", CLOSED: "success", LOST: "danger",
};

export default function AdminLeadsPage() {
  const [leads,    setLeads]    = useState<Lead[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [selected, setSelected] = useState<Lead | null>(null);
  const [newStatus,setNewStatus]= useState("");
  const [notes,    setNotes]    = useState("");
  const [saving,   setSaving]   = useState(false);
  const [filter,   setFilter]   = useState("ALL");

  const load = () => {
    apiFetch<{ data: Lead[] }>("/real-estate/leads")
      .then(r => setLeads(r.data)).catch(console.error).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const handleUpdate = async () => {
    if (!selected || !newStatus) return;
    setSaving(true);
    try {
      await apiFetch(`/real-estate/leads/${selected.id}/status`, { method: "PATCH", body: { status: newStatus, notes } });
      setSelected(null); load();
    } catch (err: any) { console.error(err.message); }
    finally { setSaving(false); }
  };

  const filtered = filter === "ALL" ? leads : leads.filter(l => l.status === filter);

  const columns: Column<Lead>[] = [
    { key: "name",   header: "Lead",   cell: r => <div><p className="font-medium text-[var(--color-fg)] text-sm">{r.name}</p><p className="text-xs text-[var(--color-muted)] mt-0.5">{r.email ?? r.phone ?? "—"}</p></div> },
    { key: "source", header: "Source", cell: r => <span className="text-xs text-[var(--color-muted)]">{r.source}</span> },
    { key: "budget", header: "Budget", cell: r => <span className="font-medium tabular-nums text-sm">{r.budget ? `$${r.budget.toLocaleString()}` : "—"}</span> },
    { key: "type",   header: "Pref. Type", cell: r => <span className="text-xs text-[var(--color-muted)]">{r.preferredType ?? "—"}</span> },
    { key: "status", header: "Status", cell: r => <Badge variant={STATUS_VARIANT[r.status] ?? "default"} dot>{r.status.replace("_"," ")}</Badge> },
    { key: "date",   header: "Created", cell: r => <span className="text-xs text-[var(--color-muted)] tabular-nums">{new Date(r.createdAt).toLocaleDateString()}</span> },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div><h1 className="text-2xl font-bold text-[var(--color-fg)]">Leads</h1><p className="text-sm text-[var(--color-muted)] mt-0.5">Manage the buyer lead pipeline</p></div>

      <div className="flex gap-1.5 flex-wrap">
        {["ALL", ...STATUSES].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={["rounded-lg px-3 py-1.5 text-xs font-semibold transition-all",
              filter === f ? "bg-[var(--color-accent)] text-[var(--color-accent-fg)]"
                : "bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-muted)] hover:text-[var(--color-fg)]"].join(" ")}>
            {f.replace("_"," ")}{f !== "ALL" && ` (${leads.filter(l => l.status === f).length})`}
          </button>
        ))}
      </div>

      {loading ? <PageLoader /> : filtered.length === 0 ? (
        <EmptyState icon="👤" title="No leads found" description="Leads will appear here once added." />
      ) : (
        <DataTable columns={columns} data={filtered} keyExtractor={r => r.id}
          onRowClick={r => { setSelected(r); setNewStatus(r.status); setNotes(r.notes ?? ""); }} />
      )}

      <Drawer open={!!selected} onClose={() => setSelected(null)} title={selected ? selected.name : ""}>
        {selected && (
          <div className="flex flex-col gap-5">
            <div className="rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] p-4">
              <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                {[
                  ["Email",       selected.email ?? "—"],
                  ["Phone",       selected.phone ?? "—"],
                  ["Source",      selected.source],
                  ["Budget",      selected.budget ? `$${selected.budget.toLocaleString()}` : "—"],
                  ["Pref. Type",  selected.preferredType ?? "—"],
                  ["Created",     new Date(selected.createdAt).toLocaleDateString()],
                ].map(([k, v]) => (
                  <div key={k}>
                    <p className="text-[10px] uppercase tracking-wider text-[var(--color-muted)] font-semibold">{k}</p>
                    <p className="text-[var(--color-fg)] font-medium mt-0.5">{v}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-[var(--color-muted)]">Current status:</span>
              <Badge variant={STATUS_VARIANT[selected.status] ?? "default"} dot>{selected.status.replace("_"," ")}</Badge>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-[var(--color-muted)] uppercase tracking-wide">Update Status</label>
              <div className="grid grid-cols-2 gap-2">
                {STATUSES.map(s => (
                  <button key={s} onClick={() => setNewStatus(s)}
                    className={["rounded-lg border py-2 text-xs font-semibold transition-all",
                      newStatus === s ? "border-[var(--color-accent)] bg-[var(--color-accent)]/15 text-[var(--color-accent)]"
                        : "border-[var(--color-border)] text-[var(--color-muted)] hover:border-[var(--color-fg)]/30"].join(" ")}>
                    {s.replace("_"," ")}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-[var(--color-muted)] uppercase tracking-wide">Notes</label>
              <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3}
                placeholder="Add a note about this lead..."
                className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm text-[var(--color-fg)] placeholder:text-[var(--color-muted)] outline-none resize-none focus:ring-1 focus:ring-[var(--color-accent)]" />
            </div>

            <Button loading={saving} onClick={handleUpdate} disabled={!newStatus}>Update Lead</Button>
          </div>
        )}
      </Drawer>
    </div>
  );
}
