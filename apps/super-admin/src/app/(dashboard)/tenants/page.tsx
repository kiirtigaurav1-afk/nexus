"use client";

import { useEffect, useState } from "react";
import { Button, Badge, DataTable, Drawer, Input, Select, FormField, PageLoader, EmptyState } from "@nexus/ui";
import { useForm } from "react-hook-form";
import { apiFetch } from "@/lib/api";
import { NICHE_REGISTRY } from "@nexus/config";
import type { Column } from "@nexus/ui";

interface Tenant {
  id: string;
  name: string;
  nicheId: string;
  slug: string;
  isActive: boolean;
  createdAt: string;
}

interface CreateForm {
  name: string;
  nicheId: string;
  slug: string;
}

export default function TenantsPage() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [creating, setCreating] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<CreateForm>();

  const load = async () => {
    try {
      const res = await apiFetch<{ data: Tenant[] }>("/tenants");
      setTenants(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const onSubmit = async (data: CreateForm) => {
    setCreating(true);
    try {
      await apiFetch("/tenants", { method: "POST", body: data });
      reset();
      setDrawerOpen(false);
      load();
    } catch (err: any) {
      console.error(err.message);
    } finally {
      setCreating(false);
    }
  };

  const toggleActive = async (tenant: Tenant) => {
    await apiFetch(`/tenants/${tenant.id}`, {
      method: "PATCH",
      body: { isActive: !tenant.isActive },
    });
    load();
  };

  const columns: Column<Tenant>[] = [
    {
      key: "name",
      header: "Name",
      cell: (row) => (
        <span className="font-medium text-[var(--color-fg)]">{row.name}</span>
      ),
    },
    {
      key: "nicheId",
      header: "Niche",
      cell: (row) => (
        <Badge variant="info" className="capitalize">{row.nicheId}</Badge>
      ),
    },
    {
      key: "slug",
      header: "Slug",
      cell: (row) => (
        <span className="font-mono text-xs text-[var(--color-muted)]">{row.slug}</span>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => (
        <Badge variant={row.isActive ? "success" : "danger"} dot>
          {row.isActive ? "Active" : "Disabled"}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: "",
      width: "80px",
      cell: (row) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={(e) => { e.stopPropagation(); toggleActive(row); }}
        >
          {row.isActive ? "Disable" : "Enable"}
        </Button>
      ),
    },
  ];

  const nicheOptions = [
    { value: "", label: "Select niche..." },
    ...NICHE_REGISTRY.map((n) => ({ value: n.id, label: n.label })),
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[var(--color-fg)]">Tenants</h1>
          <p className="text-sm text-[var(--color-muted)] mt-0.5">
            {tenants.length} tenant{tenants.length !== 1 ? "s" : ""} across all niches
          </p>
        </div>
        <Button onClick={() => setDrawerOpen(true)} size="sm">
          + New Tenant
        </Button>
      </div>

      {loading ? (
        <PageLoader />
      ) : tenants.length === 0 ? (
        <EmptyState
          icon="🏢"
          title="No tenants yet"
          description="Create your first tenant to start onboarding clients."
          action={<Button size="sm" onClick={() => setDrawerOpen(true)}>Create Tenant</Button>}
        />
      ) : (
        <DataTable columns={columns} data={tenants} keyExtractor={(r) => r.id} />
      )}

      <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title="New Tenant">
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <Input
            label="Tenant Name"
            placeholder="Acme Lending Co."
            error={errors.name?.message}
            {...register("name", { required: "Name is required" })}
          />
          <FormField label="Niche" error={errors.nicheId?.message}>
            <Select
              options={nicheOptions}
              error={errors.nicheId?.message}
              {...register("nicheId", { required: "Niche is required" })}
            />
          </FormField>
          <Input
            label="Slug"
            placeholder="acme-lending"
            hint="URL-safe identifier, must be unique"
            error={errors.slug?.message}
            {...register("slug", {
              required: "Slug is required",
              pattern: { value: /^[a-z0-9-]+$/, message: "Lowercase letters, numbers, hyphens only" },
            })}
          />
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="ghost" onClick={() => setDrawerOpen(false)} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" loading={creating} className="flex-1">
              Create
            </Button>
          </div>
        </form>
      </Drawer>
    </div>
  );
}