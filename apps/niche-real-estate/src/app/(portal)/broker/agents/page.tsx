"use client";

import { useEffect, useState } from "react";
import { Badge, DataTable, PageLoader, EmptyState } from "@nexus/ui";
import { apiFetch } from "@/lib/api";
import type { Column } from "@nexus/ui";

interface User { id: string; firstName: string; lastName: string; email: string; role: string; isActive: boolean; createdAt: string }

export default function BrokerAgentsPage() {
  const [agents,  setAgents]  = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ data: User[] }>("/users")
      .then(r => setAgents(r.data.filter(u => u.role === "STAFF")))
      .catch(console.error).finally(() => setLoading(false));
  }, []);

  const columns: Column<User>[] = [
    { key: "name",   header: "Agent",  cell: r => <div><p className="font-medium text-[var(--color-fg)] text-sm">{r.firstName} {r.lastName}</p><p className="text-xs text-[var(--color-muted)] mt-0.5">{r.email}</p></div> },
    { key: "status", header: "Status", cell: r => <Badge variant={r.isActive ? "success" : "default"} dot>{r.isActive ? "Active" : "Inactive"}</Badge> },
    { key: "joined", header: "Joined", cell: r => <span className="text-xs text-[var(--color-muted)]">{new Date(r.createdAt).toLocaleDateString()}</span> },
  ];

  if (loading) return <PageLoader />;
  return (
    <div className="flex flex-col gap-6">
      <div><h1 className="text-2xl font-bold text-[var(--color-fg)]">My Agents</h1><p className="text-sm text-[var(--color-muted)] mt-0.5">Agents under your brokerage</p></div>
      {agents.length === 0 ? <EmptyState icon="👤" title="No agents yet" description="" />
        : <DataTable columns={columns} data={agents} keyExtractor={r => r.id} />}
    </div>
  );
}
