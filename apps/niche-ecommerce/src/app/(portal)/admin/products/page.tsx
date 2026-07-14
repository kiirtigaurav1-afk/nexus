"use client";

import { useEffect, useState } from "react";
import { Badge, Button, DataTable, Drawer, PageLoader, EmptyState } from "@nexus/ui";
import { apiFetch } from "@/lib/api";
import type { Column } from "@nexus/ui";

interface Product {
  id: string; name: string; description?: string; sku?: string; price: number;
  comparePrice?: number; stock: number; category?: string; status: string; vendorId: string; createdAt: string;
}

const STATUSES = ["ACTIVE","PENDING_REVIEW","INACTIVE","REJECTED"];
const STATUS_VARIANT: Record<string, "warning" | "info" | "success" | "default" | "danger"> = {
  ACTIVE: "success", PENDING_REVIEW: "warning", INACTIVE: "default", REJECTED: "danger",
};

export default function AdminProductsPage() {
  const [products,  setProducts]  = useState<Product[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [selected,  setSelected]  = useState<Product | null>(null);
  const [newStatus, setNewStatus] = useState("");
  const [saving,    setSaving]    = useState(false);
  const [filter,    setFilter]    = useState("ALL");

  const load = () => {
    apiFetch<{ data: Product[] }>("/ecommerce/products")
      .then(r => setProducts(r.data)).catch(console.error).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const handleUpdate = async () => {
    if (!selected || !newStatus) return;
    setSaving(true);
    try {
      await apiFetch(`/ecommerce/products/${selected.id}/status`, { method: "PATCH", body: { status: newStatus } });
      setSelected(null); load();
    } catch (err: any) { console.error(err.message); }
    finally { setSaving(false); }
  };

  const filtered = filter === "ALL" ? products : products.filter(p => p.status === filter);

  const columns: Column<Product>[] = [
    { key: "name",     header: "Product",  cell: r => <div><p className="font-medium text-[var(--color-fg)] text-sm truncate max-w-[200px]">{r.name}</p><p className="text-xs text-[var(--color-muted)] mt-0.5">{r.category ?? "—"}</p></div> },
    { key: "sku",      header: "SKU",      cell: r => <span className="font-mono text-xs text-[var(--color-muted)]">{r.sku ?? "—"}</span> },
    { key: "price",    header: "Price",    cell: r => <span className="font-semibold tabular-nums text-[var(--color-fg)]">${r.price.toFixed(2)}</span> },
    { key: "stock",    header: "Stock",    cell: r => <span className={`text-sm tabular-nums ${r.stock < 5 ? "text-red-400 font-semibold" : "text-[var(--color-muted)]"}`}>{r.stock}</span> },
    { key: "status",   header: "Status",   cell: r => <Badge variant={STATUS_VARIANT[r.status] ?? "default"} dot>{r.status.replace("_"," ")}</Badge> },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div><h1 className="text-2xl font-bold text-[var(--color-fg)]">Products</h1><p className="text-sm text-[var(--color-muted)] mt-0.5">Review and manage the product catalog</p></div>

      <div className="flex gap-1.5 flex-wrap">
        {["ALL", ...STATUSES].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={["rounded-lg px-3 py-1.5 text-xs font-semibold transition-all",
              filter === f ? "bg-[var(--color-accent)] text-[var(--color-accent-fg)]"
                : "bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-muted)] hover:text-[var(--color-fg)]"].join(" ")}>
            {f.replace("_"," ")}{f !== "ALL" && ` (${products.filter(p => p.status === f).length})`}
          </button>
        ))}
      </div>

      {loading ? <PageLoader /> : filtered.length === 0 ? (
        <EmptyState icon="📦" title={filter === "ALL" ? "No products yet" : `No ${filter.replace("_"," ")} products`} description="Products will appear here once vendors list them." />
      ) : (
        <DataTable columns={columns} data={filtered} keyExtractor={r => r.id} onRowClick={r => { setSelected(r); setNewStatus(r.status); }} />
      )}

      <Drawer open={!!selected} onClose={() => setSelected(null)} title={selected?.name ?? ""}>
        {selected && (
          <div className="flex flex-col gap-5">
            <div className="rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] p-4">
              <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                {[
                  ["SKU",           selected.sku ?? "—"],
                  ["Category",      selected.category ?? "—"],
                  ["Price",         `$${selected.price.toFixed(2)}`],
                  ["Compare Price", selected.comparePrice ? `$${selected.comparePrice.toFixed(2)}` : "—"],
                  ["Stock",         selected.stock],
                  ["Vendor ID",     selected.vendorId.slice(-8)],
                ].map(([k, v]) => (
                  <div key={k as string}>
                    <p className="text-[10px] uppercase tracking-wider text-[var(--color-muted)] font-semibold">{k}</p>
                    <p className="text-[var(--color-fg)] font-medium mt-0.5">{String(v)}</p>
                  </div>
                ))}
              </div>
              {selected.description && (
                <div className="mt-3 border-t border-[var(--color-border)] pt-3">
                  <p className="text-[10px] uppercase tracking-wider text-[var(--color-muted)] font-semibold mb-1">Description</p>
                  <p className="text-sm text-[var(--color-fg)] leading-relaxed">{selected.description}</p>
                </div>
              )}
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
