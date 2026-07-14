"use client";

import { useEffect, useState } from "react";
import { Badge, Button, DataTable, Drawer, Input, PageLoader, EmptyState } from "@nexus/ui";
import { apiFetch } from "@/lib/api";
import { useForm } from "react-hook-form";
import type { Column } from "@nexus/ui";

interface Product {
  id: string; name: string; description?: string; sku?: string; price: number;
  comparePrice?: number; stock: number; category?: string; status: string; createdAt: string;
}

interface CreateForm {
  name: string; description?: string; sku?: string; price: number;
  comparePrice?: number; stock: number; category?: string;
}

const STATUS_VARIANT: Record<string, "warning" | "info" | "success" | "default" | "danger"> = {
  ACTIVE: "success", PENDING_REVIEW: "warning", INACTIVE: "default", REJECTED: "danger",
};

export default function VendorProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [creating, setCreating] = useState(false);
  const [saving,   setSaving]   = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<CreateForm>();

  const load = () => {
    apiFetch<{ data: Product[] }>("/ecommerce/products")
      .then(r => setProducts(r.data)).catch(console.error).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const onSubmit = async (data: CreateForm) => {
    setSaving(true);
    try {
      await apiFetch("/ecommerce/products", {
        method: "POST",
        body: { ...data, price: Number(data.price), stock: Number(data.stock), comparePrice: data.comparePrice ? Number(data.comparePrice) : undefined },
      });
      reset(); setCreating(false); load();
    } catch (err: any) { console.error(err.message); }
    finally { setSaving(false); }
  };

  const columns: Column<Product>[] = [
    { key: "name",     header: "Product",  cell: r => <div><p className="font-medium text-[var(--color-fg)] text-sm truncate max-w-[200px]">{r.name}</p><p className="text-xs text-[var(--color-muted)] mt-0.5">{r.category ?? "—"}</p></div> },
    { key: "sku",      header: "SKU",      cell: r => <span className="font-mono text-xs text-[var(--color-muted)]">{r.sku ?? "—"}</span> },
    { key: "price",    header: "Price",    cell: r => <span className="font-semibold tabular-nums">${r.price.toFixed(2)}</span> },
    { key: "stock",    header: "Stock",    cell: r => <span className={`text-sm tabular-nums ${r.stock < 5 ? "text-red-400 font-semibold" : "text-[var(--color-muted)]"}`}>{r.stock}</span> },
    { key: "status",   header: "Status",   cell: r => <Badge variant={STATUS_VARIANT[r.status] ?? "default"} dot>{r.status.replace("_"," ")}</Badge> },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-[var(--color-fg)]">My Products</h1><p className="text-sm text-[var(--color-muted)] mt-0.5">Manage your product catalog</p></div>
        <Button onClick={() => setCreating(true)}>+ Add Product</Button>
      </div>

      {loading ? <PageLoader /> : products.length === 0 ? (
        <EmptyState icon="📦" title="No products yet" description="Add your first product to start selling." />
      ) : (
        <DataTable columns={columns} data={products} keyExtractor={r => r.id} />
      )}

      <Drawer open={creating} onClose={() => { setCreating(false); reset(); }} title="Add New Product">
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <Input label="Product Name" error={errors.name?.message} {...register("name", { required: "Product name is required" })} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Price ($)" type="number" step="0.01" error={errors.price?.message} {...register("price", { required: "Price is required" })} />
            <Input label="Compare Price ($)" type="number" step="0.01" {...register("comparePrice")} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Stock" type="number" error={errors.stock?.message} {...register("stock", { required: "Stock is required" })} />
            <Input label="SKU" {...register("sku")} />
          </div>
          <Input label="Category" {...register("category")} />
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">Description</label>
            <textarea rows={3} placeholder="Product description…"
              className="rounded-xl border px-3 py-2 text-sm outline-none transition-all resize-none"
              style={{ borderColor: "var(--color-border)", background: "var(--color-surface)", color: "var(--color-fg)" }}
              {...register("description")} />
          </div>
          <p className="text-xs text-[var(--color-muted)]">New products are submitted for admin review before going live.</p>
          <Button type="submit" loading={saving}>Submit Product</Button>
        </form>
      </Drawer>
    </div>
  );
}
