"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, Badge, PageLoader } from "@nexus/ui";
import { apiFetch } from "@/lib/api";
import { useAuthStore } from "@nexus/auth";
import { Search, Heart, FileText, Home } from "lucide-react";

interface Listing { id: string; title: string; address: string; city: string; price: number; type: string; status: string; bedrooms?: number; bathrooms?: number }

export default function BuyerDashboard() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading,  setLoading]  = useState(true);
  const { firstName } = useAuthStore();

  useEffect(() => {
    apiFetch<{ data: Listing[] }>("/real-estate/listings").then(r => setListings(r.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  const activeListings = listings.filter(l => l.status === "ACTIVE");

  if (loading) return <PageLoader />;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-sm text-[var(--color-muted)]">{new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</p>
        <h1 className="text-2xl font-bold text-[var(--color-fg)] mt-0.5">Welcome back{firstName ? `, ${firstName}` : ""}</h1>
        <p className="text-sm text-[var(--color-muted)] mt-1">{activeListings.length} properties available in your market</p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Active Listings", value: activeListings.length, icon: Home,     href: "/buyer/search" },
          { label: "Saved",           value: 0,                     icon: Heart,    href: "/buyer/saved"  },
          { label: "My Offers",       value: 0,                     icon: FileText, href: "/buyer/offers" },
        ].map(k => (
          <a key={k.label} href={k.href}
            className="flex flex-col gap-3 rounded-xl border p-4 transition-all hover:border-[var(--color-accent)]"
            style={{ borderColor: "color-mix(in srgb, var(--color-border) 55%, transparent)", background: "var(--color-surface)" }}>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg"
              style={{ background: "color-mix(in srgb, var(--color-accent) 14%, transparent)" }}>
              <k.icon size={14} strokeWidth={2} />
            </div>
            <div>
              <p className="text-2xl font-bold text-[var(--color-fg)] tabular-nums leading-none">{k.value}</p>
              <p className="text-xs font-medium text-[var(--color-muted)] mt-1">{k.label}</p>
            </div>
          </a>
        ))}
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Featured Listings</CardTitle>
            <a href="/buyer/search" className="text-xs text-[var(--color-accent)] hover:underline">Browse all →</a>
          </div>
        </CardHeader>
        {activeListings.length === 0 ? (
          <p className="text-sm text-[var(--color-muted)] text-center py-6">No active listings available</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
            {activeListings.slice(0, 4).map(l => (
              <div key={l.id} className="rounded-xl border border-[var(--color-border)] p-4 flex flex-col gap-2"
                style={{ background: "color-mix(in srgb, var(--color-surface) 80%, transparent)" }}>
                <div className="flex items-start justify-between">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg"
                    style={{ background: "color-mix(in srgb, var(--color-accent) 12%, transparent)" }}>
                    <Home size={13} />
                  </div>
                  <Badge variant="success" dot>ACTIVE</Badge>
                </div>
                <div>
                  <p className="font-semibold text-[var(--color-fg)] text-sm truncate">{l.title}</p>
                  <p className="text-xs text-[var(--color-muted)] mt-0.5">{l.address}, {l.city}</p>
                </div>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-lg font-bold tabular-nums" style={{ color: "var(--color-accent)" }}>${l.price.toLocaleString()}</span>
                  <span className="text-xs text-[var(--color-muted)]">{l.bedrooms ?? "—"} bd · {l.bathrooms ?? "—"} ba</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
