"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, Badge, DataTable, PageLoader } from "@nexus/ui";
import { NICHE_REGISTRY } from "@nexus/config";
import type { Column } from "@nexus/ui";

interface NicheRow {
  id: string;
  label: string;
  color: string;
  accentColor: string;
  devPort: number;
  tenants: number;
}

export default function NichesPage() {
  const [data, setData] = useState<NicheRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Build from registry — tenants count will be fetched when backend is live
    const rows: NicheRow[] = NICHE_REGISTRY.map((n) => ({
      id: n.id,
      label: n.label,
      color: n.color,
      accentColor: n.accentColor,
      devPort: n.devPort,
      tenants: 0,
    }));
    setData(rows);
    setLoading(false);
  }, []);

  const columns: Column<NicheRow>[] = [
    {
      key: "label",
      header: "Niche",
      cell: (row) => (
        <div className="flex items-center gap-2">
          <span
            className="h-3 w-3 rounded-full shrink-0"
            style={{ background: row.accentColor }}
          />
          <span className="font-medium text-[var(--color-fg)]">{row.label}</span>
        </div>
      ),
    },
    {
      key: "id",
      header: "ID",
      cell: (row) => (
        <span className="font-mono text-xs text-[var(--color-muted)]">{row.id}</span>
      ),
    },
    {
      key: "devPort",
      header: "Dev Port",
      cell: (row) => (
        <Badge variant="outline">:{row.devPort}</Badge>
      ),
    },
    {
      key: "tenants",
      header: "Tenants",
      cell: (row) => (
        <span className="text-[var(--color-fg)]">{row.tenants}</span>
      ),
    },
  ];

  if (loading) return <PageLoader />;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold text-[var(--color-fg)]">Niche Control</h1>
        <p className="text-sm text-[var(--color-muted)] mt-0.5">
          All 10 registered niches and their configuration
        </p>
      </div>

      <DataTable
        columns={columns}
        data={data}
        keyExtractor={(r) => r.id}
      />
    </div>
  );
}