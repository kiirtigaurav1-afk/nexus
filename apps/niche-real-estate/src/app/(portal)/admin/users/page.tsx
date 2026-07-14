"use client";

import { useEffect, useState } from "react";
import { Badge, DataTable, PageLoader, EmptyState } from "@nexus/ui";
import { apiFetch } from "@/lib/api";
import type { Column } from "@nexus/ui";

interface User { id: string; firstName: string; lastName: string; email: string; role: string; isActive: boolean; createdAt: string }

const ROLE_VARIANT: Record<string, "warning" | "info" | "success" | "default"> = {
  ADMIN: "warning", MANAGER: "info", STAFF: "success", CLIENT: "default",
};

export default function AdminUsersPage() {
  const [users,   setUsers]   = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ data: User[] }>("/users").then(r => setUsers(r.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  const columns: Column<User>[] = [
    { key: "name",   header: "Name",   cell: r => <div><p className="font-medium text-[var(--color-fg)] text-sm">{r.firstName} {r.lastName}</p><p className="text-xs text-[var(--color-muted)] mt-0.5">{r.email}</p></div> },
    { key: "role",   header: "Role",   cell: r => <Badge variant={ROLE_VARIANT[r.role] ?? "default"} dot>{r.role}</Badge> },
    { key: "status", header: "Status", cell: r => <Badge variant={r.isActive ? "success" : "default"} dot>{r.isActive ? "Active" : "Inactive"}</Badge> },
    { key: "joined", header: "Joined", cell: r => <span className="text-xs text-[var(--color-muted)] tabular-nums">{new Date(r.createdAt).toLocaleDateString()}</span> },
  ];

  if (loading) return <PageLoader />;
  return (
    <div className="flex flex-col gap-6">
      <div><h1 className="text-2xl font-bold text-[var(--color-fg)]">Users</h1><p className="text-sm text-[var(--color-muted)] mt-0.5">All platform users</p></div>
      {users.length === 0 ? <EmptyState icon="👥" title="No users yet" description="Users appear here once registered." />
        : <DataTable columns={columns} data={users} keyExtractor={r => r.id} />}
    </div>
  );
}
