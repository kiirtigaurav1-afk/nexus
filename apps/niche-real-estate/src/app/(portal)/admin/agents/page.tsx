"use client";

import { useEffect, useState } from "react";
import { Card, DataTable, Badge, PageLoader, EmptyState } from "@nexus/ui";
import { apiFetch } from "@/lib/api";
import type { Column } from "@nexus/ui";

interface User { id: string; firstName: string; lastName: string; email: string; role: string; isActive: boolean; createdAt: string }

export default function AdminAgentsPage() {
  const [agents,  setAgents]  = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ data: User[] }>("/users")
      .then(r => setAgents(r.data.filter(u => u.role === "STAFF")))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const columns: Column<User>[] = [
    { key: "name",   header: "Agent",  cell: r => <div><p className="font-medium text-[var(--color-fg)] text-sm">{r.firstName} {r.lastName}</p><p className="text-xs text-[var(--color-muted)] mt-0.5">{r.email}</p></div> },
    { key: "role",   header: "Role",   cell: r => <Badge variant="info" dot>{r.role}</Badge> },
    { key: "status", header: "Status", cell: r => <Badge variant={r.isActive ? "success" : "default"} dot>{r.isActive ? "Active" : "Inactive"}</Badge> },
    { key: "joined", header: "Joined", cell: r => <span className="text-xs text-[var(--color-muted)] tabular-nums">{new Date(r.createdAt).toLocaleDateString()}</span> },
  ];

  if (loading) return <PageLoader />;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-fg)]">Agents</h1>
        <p className="text-sm text-[var(--color-muted)] mt-0.5">All agents on the platform</p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Total Agents", value: agents.length },
          { label: "Active",       value: agents.filter(a => a.isActive).length },
          { label: "Inactive",     value: agents.filter(a => !a.isActive).length },
        ].map(s => (
          <Card key={s.label} className="flex flex-col gap-1">
            <p className="text-2xl font-bold text-[var(--color-fg)] tabular-nums">{s.value}</p>
            <p className="text-xs text-[var(--color-muted)]">{s.label}</p>
          </Card>
        ))}
      </div>

      {agents.length === 0 ? (
        <EmptyState icon="👤" title="No agents yet" description="Agents will appear here once added." />
      ) : (
        <DataTable columns={columns} data={agents} keyExtractor={r => r.id} emptyState="No agents found" />
      )}
    </div>
  );
}
