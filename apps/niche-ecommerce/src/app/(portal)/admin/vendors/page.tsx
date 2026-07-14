"use client";

import { useEffect, useState } from "react";
import { Badge, DataTable, PageLoader, EmptyState } from "@nexus/ui";
import { apiFetch } from "@/lib/api";
import type { Column } from "@nexus/ui";

interface User {
  id: string; firstName: string; lastName: string; email: string;
  role: string; status: string; createdAt: string;
}

export default function AdminVendorsPage() {
  const [vendors, setVendors] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ data: User[] }>("/users")
      .then(r => setVendors(r.data.filter(u => u.role === "MANAGER")))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const columns: Column<User>[] = [
    { key: "name",  header: "Vendor", cell: r => <div><p className="font-medium text-[var(--color-fg)] text-sm">{r.firstName} {r.lastName}</p><p className="text-xs text-[var(--color-muted)]">{r.email}</p></div> },
    { key: "role",  header: "Role",   cell: () => <Badge variant="info">Vendor</Badge> },
    { key: "status", header: "Status", cell: r => <Badge variant={r.status === "ACTIVE" ? "success" : "default"} dot>{r.status}</Badge> },
    { key: "joined", header: "Joined", cell: r => <span className="text-xs text-[var(--color-muted)]">{new Date(r.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "2-digit" })}</span> },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div><h1 className="text-2xl font-bold text-[var(--color-fg)]">Vendors</h1><p className="text-sm text-[var(--color-muted)] mt-0.5">Vendors registered on the platform</p></div>
      {loading ? <PageLoader /> : vendors.length === 0 ? (
        <EmptyState icon="🏪" title="No vendors yet" description="Vendors will appear here once they register." />
      ) : (
        <DataTable columns={columns} data={vendors} keyExtractor={r => r.id} />
      )}
    </div>
  );
}
