"use client";

import { useEffect, useState } from "react";
import { Badge, PageLoader, EmptyState } from "@nexus/ui";
import { apiFetch } from "@/lib/api";
import { Home, Search } from "lucide-react";

interface Listing { id: string; title: string; address: string; city: string; state: string; type: string; price: number; bedrooms?: number; bathrooms?: number; sqft?: number; status: string }

const TYPES = ["ALL","RESIDENTIAL","COMMERCIAL","LAND","RENTAL"];

export default function BuyerSearchPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [maxPrice,   setMaxPrice]   = useState("");
  const [query,      setQuery]      = useState("");

  useEffect(() => {
    apiFetch<{ data: Listing[] }>("/real-estate/listings").then(r => setListings(r.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  const active = listings.filter(l => l.status === "ACTIVE");
  const filtered = active.filter(l => {
    if (typeFilter !== "ALL" && l.type !== typeFilter) return false;
    if (maxPrice && l.price > Number(maxPrice)) return false;
    if (query && !l.title.toLowerCase().includes(query.toLowerCase()) && !l.city.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="flex flex-col gap-6">
      <div><h1 className="text-2xl font-bold text-[var(--color-fg)]">Browse Properties</h1><p className="text-sm text-[var(--color-muted)] mt-0.5">{active.length} active listings available</p></div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-muted)]" />
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search by name or city…"
            className="h-10 w-full rounded-xl border pl-9 pr-4 text-sm outline-none"
            style={{ borderColor: "var(--color-border)", background: "var(--color-surface)", color: "var(--color-fg)" }} />
        </div>
        <input value={maxPrice} onChange={e => setMaxPrice(e.target.value)} type="number" placeholder="Max price…"
          className="h-10 w-40 rounded-xl border px-4 text-sm outline-none"
          style={{ borderColor: "var(--color-border)", background: "var(--color-surface)", color: "var(--color-fg)" }} />
      </div>

      <div className="flex gap-1.5 flex-wrap">
        {TYPES.map(t => (
          <button key={t} onClick={() => setTypeFilter(t)}
            className={["rounded-lg px-3 py-1.5 text-xs font-semibold transition-all",
              typeFilter === t ? "bg-[var(--color-accent)] text-[var(--color-accent-fg)]"
                : "bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-muted)] hover:text-[var(--color-fg)]"].join(" ")}>
            {t}
          </button>
        ))}
      </div>

      {loading ? <PageLoader /> : filtered.length === 0 ? (
        <EmptyState icon="🏠" title="No listings match your search" description="Try adjusting your filters." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(l => (
            <div key={l.id} className="rounded-2xl border flex flex-col gap-3 p-5 transition-all hover:border-[var(--color-accent)]/50"
              style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}>
              <div className="flex items-start justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl"
                  style={{ background: "color-mix(in srgb, var(--color-accent) 12%, transparent)" }}>
                  <Home size={15} />
                </div>
                <Badge variant="info" dot>{l.type}</Badge>
              </div>
              <div>
                <p className="font-semibold text-[var(--color-fg)] leading-tight">{l.title}</p>
                <p className="text-xs text-[var(--color-muted)] mt-1">{l.address}, {l.city}, {l.state}</p>
              </div>
              <div className="flex items-center justify-between border-t border-[var(--color-border)] pt-3 mt-1">
                <span className="text-xl font-bold tabular-nums" style={{ color: "var(--color-accent)" }}>${l.price.toLocaleString()}</span>
                <span className="text-xs text-[var(--color-muted)]">
                  {[l.bedrooms && `${l.bedrooms} bd`, l.bathrooms && `${l.bathrooms} ba`, l.sqft && `${l.sqft.toLocaleString()} sqft`].filter(Boolean).join(" · ")}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
