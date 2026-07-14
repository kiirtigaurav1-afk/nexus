"use client";

import { useEffect, useState } from "react";
import { Badge, DataTable, PageLoader, EmptyState } from "@nexus/ui";
import { apiFetch } from "@/lib/api";
import type { Column } from "@nexus/ui";

interface Product { id: string; name: string; sku?: string; price: number; stock: number; category?: string; status: string }

export default function ManagerInventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [filter,   setFilter]   = useState<"all" | "low" | "out">("all");

  useEffect(() => {
    apiFetch<{ data: Product[] }>("/ecommerce/products")
      .then(r => setProducts(r.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  const filtered =
    filter === "low" ? products.filter(p => p.stock > 0 && p.stock < 10) :
    filter === "out" ? products.filter(p => p.stock === 0) :
    products;

  const columns: Column<Product>[] = [
    { key: "name",     header: "Product",   cell: r => <div><p className="font-medium text-[var(--color-fg)] text-sm">{r.name}</p><p className="text-xs text-[var(--color-muted)]">{r.category ?? "—"}</p></div> },
    { key: "sku",      header: "SKU",       cell: r => <span className="font-mono text-xs text-[var(--color-muted)]">{r.sku ?? "—"}</span> },
    { key: "price",    header: "Price",     cell: r => <span className="tabular-nums">${r.price.toFixed(2)}</span> },
    { key: "stock",    header: "Stock",     cell: r => (
      <span className={`font-semibold tabular-nums ${r.stock === 0 ? "text-red-400" : r.stock < 10 ? "text-yellow-400" : "text-[var(--color-fg)]"}`}>
        {r.stock === 0 ? "Out of stock" : r.stock}
      </span>
    )},
    { key: "status", header: "Status", cell: r => (
      <Badge variant={r.stock === 0 ? "danger" : r.stock < 10 ? "warning" : "success"} dot>
        {r.stock === 0 ? "Out of Stock" : r.stock < 10 ? "Low Stock" : "In Stock"}
      </Badge>
    )},
  ];

  const lowCount = products.filter(p => p.stock > 0 && p.stock < 10).length;
  const outCount = products.filter(p => p.stock === 0).length;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-fg)]">Inventory</h1>
        <p className="text-sm text-[var(--color-muted)] mt-0.5">Track stock levels across all products</p>
      </div>

      {lowCount > 0 || outCount > 0 ? (
        <div className="rounded-xl border p-4 flex items-start gap-3"
          style={{ borderColor: "color-mix(in srgb, #f59e0b 30%, transparent)", background: "color-mix(in srgb, #f59e0b 6%, transparent)" }}>
          <span className="text-lg">⚠️</span>
          <div>
            <p className="text-sm font-semibold" style={{ color: "#f59e0b" }}>Stock Alert</p>
            <p className="text-xs text-[var(--color-muted)] mt-0.5">
              {outCount > 0 && <span>{outCount} product{outCount !== 1 ? "s" : ""} out of stock. </span>}
              {lowCount > 0 && <span>{lowCount} product{lowCount !== 1 ? "s" : ""} running low (under 10 units).</span>}
            </p>
          </div>
        </div>
      ) : null}

      <div className="flex gap-1.5">
        {([["all","All Products"], ["low","Low Stock"], ["out","Out of Stock"]] as const).map(([v, l]) => (
          <button key={v} onClick={() => setFilter(v)}
            className={["rounded-lg px-3 py-1.5 text-xs font-semibold transition-all",
              filter === v ? "bg-[var(--color-accent)] text-[var(--color-accent-fg)]"
                : "bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-muted)] hover:text-[var(--color-fg)]"].join(" ")}>
            {l}
          </button>
        ))}
      </div>

      {loading ? <PageLoader /> : filtered.length === 0 ? (
        <EmptyState icon="📦" title="No products" description="Products will appear here once listed by vendors." />
      ) : (
        <DataTable columns={columns} data={filtered} keyExtractor={r => r.id} />
      )}
    </div>
  );
}
