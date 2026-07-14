"use client";

import { useEffect, useState } from "react";
import { Badge, Button, DataTable, Drawer, Input, PageLoader, EmptyState } from "@nexus/ui";
import { apiFetch } from "@/lib/api";
import type { Column } from "@nexus/ui";

interface Listing {
  id: string; title: string; address: string; city: string; state: string;
  type: string; price: number; bedrooms?: number; bathrooms?: number; sqft?: number;
  status: string; commissionRate: number; createdAt: string; soldAt?: string;
}

const STATUSES = ["ACTIVE","PENDING","UNDER_CONTRACT","SOLD","WITHDRAWN"];
const STATUS_VARIANT: Record<string, "warning" | "info" | "success" | "default" | "danger"> = {
  ACTIVE: "success", PENDING: "warning", UNDER_CONTRACT: "info", SOLD: "default", WITHDRAWN: "danger",
};

export default function AdminListingsPage() {
  const [listings,  setListings]  = useState<Listing[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [selected,  setSelected]  = useState<Listing | null>(null);
  const [newStatus, setNewStatus] = useState("");
  const [saving,    setSaving]    = useState(false);
  const [filter,    setFilter]    = useState("ALL");

  const load = () => {
    apiFetch<{ data: Listing[] }>("/real-estate/listings")
      .then(r => setListings(r.data)).catch(console.error).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const handleUpdate = async () => {
    if (!selected || !newStatus) return;
    setSaving(true);
    try {
      await apiFetch(`/real-estate/listings/${selected.id}/status`, { method: "PATCH", body: { status: newStatus } });
      setSelected(null); load();
    } catch (err: any) { console.error(err.message); }
    finally { setSaving(false); }
  };

  const filtered = filter === "ALL" ? listings : listings.filter(l => l.status === filter);

  const columns: Column<Listing>[] = [
    { key: "title",  header: "Property", cell: r => <div><p className="font-medium text-[var(--color-fg)] text-sm truncate max-w-[200px]">{r.title}</p><p className="text-xs text-[var(--color-muted)] mt-0.5">{r.address}, {r.city}</p></div> },
    { key: "type",   header: "Type",   cell: r => <span className="text-sm text-[var(--color-muted)]">{r.type}</span> },
    { key: "price",  header: "Price",  cell: r => <span className="font-semibold tabular-nums text-[var(--color-fg)]">${r.price.toLocaleString()}</span> },
    { key: "beds",   header: "Beds/Baths", cell: r => <span className="text-sm text-[var(--color-muted)]">{r.bedrooms ?? "—"} / {r.bathrooms ?? "—"}</span> },
    { key: "status", header: "Status", cell: r => <Badge variant={STATUS_VARIANT[r.status] ?? "default"} dot>{r.status.replace("_"," ")}</Badge> },
    { key: "date",   header: "Listed",  cell: r => <span className="text-xs text-[var(--color-muted)] tabular-nums">{new Date(r.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "2-digit" })}</span> },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div><h1 className="text-2xl font-bold text-[var(--color-fg)]">Listings</h1><p className="text-sm text-[var(--color-muted)] mt-0.5">Manage all property listings</p></div>

      <div className="flex gap-1.5 flex-wrap">
        {["ALL", ...STATUSES].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={["rounded-lg px-3 py-1.5 text-xs font-semibold transition-all",
              filter === f ? "bg-[var(--color-accent)] text-[var(--color-accent-fg)]"
                : "bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-muted)] hover:text-[var(--color-fg)]"].join(" ")}>
            {f.replace("_"," ")}{f !== "ALL" && ` (${listings.filter(l => l.status === f).length})`}
          </button>
        ))}
      </div>

      {loading ? <PageLoader /> : filtered.length === 0 ? (
        <EmptyState icon="🏠" title={filter === "ALL" ? "No listings yet" : `No ${filter.replace("_"," ")} listings`} description="Listings will appear here once added by agents." />
      ) : (
        <DataTable columns={columns} data={filtered} keyExtractor={r => r.id} onRowClick={r => { setSelected(r); setNewStatus(r.status); }} />
      )}

      <Drawer open={!!selected} onClose={() => setSelected(null)} title={selected ? selected.title : ""}>
        {selected && (
          <div className="flex flex-col gap-5">
            <div className="rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] p-4">
              <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                {[
                  ["Address",    `${selected.address}, ${selected.city}, ${selected.state}`],
                  ["Type",       selected.type],
                  ["Price",      `$${selected.price.toLocaleString()}`],
                  ["Beds",       selected.bedrooms ?? "—"],
                  ["Baths",      selected.bathrooms ?? "—"],
                  ["Sqft",       selected.sqft ? selected.sqft.toLocaleString() : "—"],
                  ["Commission", `${selected.commissionRate}%`],
                  ["Listed",     new Date(selected.createdAt).toLocaleDateString()],
                ].map(([k, v]) => (
                  <div key={k}>
                    <p className="text-[10px] uppercase tracking-wider text-[var(--color-muted)] font-semibold">{k}</p>
                    <p className="text-[var(--color-fg)] font-medium mt-0.5">{String(v)}</p>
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
                        : "border-[var(--color-border)] text-[var(--color-muted)] hover:border-[var(--color-fg)]/30 hover:text-[var(--color-fg)]"].join(" ")}>
                    {s.replace("_"," ")}
                  </button>
                ))}
              </div>
            </div>

            <Button loading={saving} onClick={handleUpdate} disabled={!newStatus || newStatus === selected.status}>
              Update Status
            </Button>
          </div>
        )}
      </Drawer>
    </div>
  );
}
