"use client";

import { useEffect, useState } from "react";
import { Badge, Button, DataTable, Drawer, Input, PageLoader, EmptyState } from "@nexus/ui";
import { apiFetch } from "@/lib/api";
import type { Column } from "@nexus/ui";

interface Listing { id: string; title: string; address: string; city: string; type: string; price: number; bedrooms?: number; bathrooms?: number; sqft?: number; status: string; commissionRate: number; createdAt: string }

const STATUSES = ["ACTIVE","PENDING","UNDER_CONTRACT","SOLD","WITHDRAWN"];
const STATUS_VARIANT: Record<string, "warning"|"info"|"success"|"default"|"danger"> = {
  ACTIVE: "success", PENDING: "warning", UNDER_CONTRACT: "info", SOLD: "default", WITHDRAWN: "danger",
};

interface NewListingForm { title: string; address: string; city: string; state: string; zip: string; type: string; price: string; bedrooms: string; bathrooms: string; sqft: string; commissionRate: string }

export default function AgentListingsPage() {
  const [listings,  setListings]  = useState<Listing[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [selected,  setSelected]  = useState<Listing | null>(null);
  const [newStatus, setNewStatus] = useState("");
  const [saving,    setSaving]    = useState(false);
  const [showAdd,   setShowAdd]   = useState(false);
  const [form,      setForm]      = useState<NewListingForm>({ title: "", address: "", city: "", state: "", zip: "", type: "RESIDENTIAL", price: "", bedrooms: "", bathrooms: "", sqft: "", commissionRate: "3" });
  const [adding,    setAdding]    = useState(false);

  const load = () => {
    apiFetch<{ data: Listing[] }>("/real-estate/listings").then(r => setListings(r.data)).catch(console.error).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const handleUpdate = async () => {
    if (!selected || !newStatus) return;
    setSaving(true);
    try { await apiFetch(`/real-estate/listings/${selected.id}/status`, { method: "PATCH", body: { status: newStatus } }); setSelected(null); load(); }
    catch (err: any) { console.error(err.message); } finally { setSaving(false); }
  };

  const handleAdd = async () => {
    setAdding(true);
    try {
      await apiFetch("/real-estate/listings", { method: "POST", body: { ...form, price: Number(form.price), bedrooms: Number(form.bedrooms), bathrooms: Number(form.bathrooms), sqft: Number(form.sqft), commissionRate: Number(form.commissionRate) } });
      setShowAdd(false); load();
    } catch (err: any) { console.error(err.message); } finally { setAdding(false); }
  };

  const columns: Column<Listing>[] = [
    { key: "title",  header: "Property", cell: r => <div><p className="font-medium text-[var(--color-fg)] text-sm truncate max-w-[180px]">{r.title}</p><p className="text-xs text-[var(--color-muted)]">{r.address}</p></div> },
    { key: "price",  header: "Price",    cell: r => <span className="font-semibold tabular-nums">${r.price.toLocaleString()}</span> },
    { key: "status", header: "Status",   cell: r => <Badge variant={STATUS_VARIANT[r.status] ?? "default"} dot>{r.status.replace("_"," ")}</Badge> },
    { key: "date",   header: "Listed",   cell: r => <span className="text-xs text-[var(--color-muted)]">{new Date(r.createdAt).toLocaleDateString()}</span> },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between">
        <div><h1 className="text-2xl font-bold text-[var(--color-fg)]">My Listings</h1><p className="text-sm text-[var(--color-muted)] mt-0.5">Properties you are listing</p></div>
        <Button onClick={() => setShowAdd(true)}>+ Add Listing</Button>
      </div>

      {loading ? <PageLoader /> : listings.length === 0 ? <EmptyState icon="🏠" title="No listings yet" description="Add your first listing above." />
        : <DataTable columns={columns} data={listings} keyExtractor={r => r.id} onRowClick={r => { setSelected(r); setNewStatus(r.status); }} />}

      {/* Update status drawer */}
      <Drawer open={!!selected} onClose={() => setSelected(null)} title={selected?.title ?? ""}>
        {selected && (
          <div className="flex flex-col gap-5">
            <div className="flex items-center gap-2"><span className="text-xs text-[var(--color-muted)]">Status:</span><Badge variant={STATUS_VARIANT[selected.status] ?? "default"} dot>{selected.status.replace("_"," ")}</Badge></div>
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
            <Button loading={saving} onClick={handleUpdate} disabled={!newStatus || newStatus === selected.status}>Update Status</Button>
          </div>
        )}
      </Drawer>

      {/* Add listing drawer */}
      <Drawer open={showAdd} onClose={() => setShowAdd(false)} title="New Listing">
        <div className="flex flex-col gap-4">
          <Input label="Title" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="3BR Modern Home" />
          <Input label="Address" value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} placeholder="123 Oak St" />
          <div className="grid grid-cols-2 gap-3">
            <Input label="City"  value={form.city}  onChange={e => setForm(f => ({ ...f, city: e.target.value }))}  placeholder="Austin" />
            <Input label="State" value={form.state} onChange={e => setForm(f => ({ ...f, state: e.target.value }))} placeholder="TX" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="ZIP"   value={form.zip}   onChange={e => setForm(f => ({ ...f, zip: e.target.value }))}   placeholder="78701" />
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">Type</label>
              <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
                className="h-11 rounded-xl border px-3 text-sm outline-none"
                style={{ borderColor: "var(--color-border)", background: "var(--color-surface)", color: "var(--color-fg)" }}>
                {["RESIDENTIAL","COMMERCIAL","LAND","RENTAL"].map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Price ($)"      type="number" value={form.price}          onChange={e => setForm(f => ({ ...f, price: e.target.value }))} />
            <Input label="Commission (%)" type="number" value={form.commissionRate} onChange={e => setForm(f => ({ ...f, commissionRate: e.target.value }))} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Input label="Beds"  type="number" value={form.bedrooms}  onChange={e => setForm(f => ({ ...f, bedrooms: e.target.value }))} />
            <Input label="Baths" type="number" value={form.bathrooms} onChange={e => setForm(f => ({ ...f, bathrooms: e.target.value }))} />
            <Input label="Sqft"  type="number" value={form.sqft}      onChange={e => setForm(f => ({ ...f, sqft: e.target.value }))} />
          </div>
          <Button loading={adding} onClick={handleAdd} disabled={!form.title || !form.price}>Create Listing</Button>
        </div>
      </Drawer>
    </div>
  );
}
