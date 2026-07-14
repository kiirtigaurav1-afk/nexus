"use client";

import { useEffect, useState } from "react";
import { Badge, DataTable, PageLoader, EmptyState } from "@nexus/ui";
import { apiFetch } from "@/lib/api";
import type { Column } from "@nexus/ui";

interface User {
  id: string; firstName: string; lastName: string; email: string;
  role: string; status: string; createdAt: string;
}

const ROLE_VARIANT: Record<string, "warning" | "info" | "success" | "default"> = {
  ADMIN: "warning", SUPER_ADMIN: "warning", MANAGER: "info", STAFF: "default", CLIENT: "success",
};
const ROLE_LABEL: Record<string, string> = {
  ADMIN: "Admin", SUPER_ADMIN: "Super Admin", MANAGER: "Vendor", STAFF: "Store Manager", CLIENT: "Customer",
};

export default function AdminUsersPage() {
  const [users,   setUsers]   = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ data: User[] }>("/users")
      .then(r => setUsers(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const columns: Column<User>[] = [
    { key: "name",   header: "Name",   cell: r => <div><p className="font-medium text-[var(--color-fg)] text-sm">{r.firstName} {r.lastName}</p><p className="text-xs text-[var(--color-muted)]">{r.email}</p></div> },
    { key: "role",   header: "Role",   cell: r => <Badge variant={ROLE_VARIANT[r.role] ?? "default"}>{ROLE_LABEL[r.role] ?? r.role}</Badge> },
    { key: "status", header: "Status", cell: r => <Badge variant={r.status === "ACTIVE" ? "success" : "default"} dot>{r.status}</Badge> },
    { key: "joined", header: "Joined", cell: r => <span className="text-xs text-[var(--color-muted)]">{new Date(r.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "2-digit" })}</span> },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-fg)]">Users</h1>
        <p className="text-sm text-[var(--color-muted)] mt-0.5">All platform users — vendors, managers, and customers</p>
      </div>
      {loading ? <PageLoader /> : users.length === 0 ? (
        <EmptyState icon="👥" title="No users yet" description="Users will appear here once they register." />
      ) : (
        <DataTable columns={columns} data={users} keyExtractor={r => r.id} />
      )}
    </div>
  );
}
