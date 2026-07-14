"use client";

import { useEffect, useState } from "react";
import { StatCard, Card, CardHeader, CardTitle, PageLoader } from "@nexus/ui";
import { apiFetch } from "@/lib/api";

interface DashboardData {
  tenantCount: number;
  userCount: number;
  activeNiches: { _id: string; count: number }[];
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ data: DashboardData }>("/super-admin/dashboard")
      .then((res) => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold text-[var(--color-fg)]">Control Room</h1>
        <p className="text-sm text-[var(--color-muted)] mt-0.5">
          Overview of all active niches and tenants
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Total Tenants" value={data?.tenantCount ?? 0} icon="🏢" />
        <StatCard label="Total Users" value={data?.userCount ?? 0} icon="👤" />
        <StatCard label="Active Niches" value={data?.activeNiches.length ?? 0} icon="◉" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Niche Distribution</CardTitle>
        </CardHeader>
        <div className="flex flex-col gap-2">
          {data?.activeNiches.map((n) => (
            <div
              key={n._id}
              className="flex items-center justify-between py-2 border-b border-[var(--color-border)] last:border-0"
            >
              <span className="text-sm capitalize text-[var(--color-fg)]">{n._id}</span>
              <span className="text-sm font-semibold text-[var(--color-accent)]">
                {n.count} tenant{n.count !== 1 ? "s" : ""}
              </span>
            </div>
          ))}
          {!data?.activeNiches.length && (
            <p className="text-sm text-[var(--color-muted)] py-4 text-center">
              No niches active yet
            </p>
          )}
        </div>
      </Card>
    </div>
  );
}