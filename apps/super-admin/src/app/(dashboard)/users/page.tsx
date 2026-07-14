"use client";

import { useEffect, useState } from "react";
import { Button, Badge, DataTable, Input, PageLoader, EmptyState } from "@nexus/ui";
import { apiFetch } from "@/lib/api";
import type { Column } from "@nexus/ui";

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  nicheId: string;
  tenantId?: string;
  isActive: boolean;
  isSuperAdmin: boolean;
  createdAt: string;
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [filtered, setFiltered] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const load = async () => {
    try {
      const res = await apiFetch<{ data: User[] }>("/users");
      setUsers(res.data);
      setFiltered(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(
      users.filter(
        (u) =>
          u.email.toLowerCase().includes(q) ||
          u.firstName.toLowerCase().includes(q) ||
          u.lastName.toLowerCase().includes(q)
      )
    );
  }, [search, users]);

  const toggleActive = async (user: User) => {
    await apiFetch(`/users/${user.id}`, {
      method: "PATCH",
      body: { isActive: !user.isActive },
    });
    load();
  };

  const columns: Column<User>[] = [
    {
      key: "name",
      header: "Name",
      cell: (row) => (
        <div>
          <p className="font-medium text-[var(--color-fg)]">
            {row.firstName} {row.lastName}
          </p>
          <p className="text-xs text-[var(--color-muted)]">{row.email}</p>
        </div>
      ),
    },
    {
      key: "niche",
      header: "Niche",
      cell: (row) => (
        <Badge variant="info" className="capitalize">{row.nicheId}</Badge>
      ),
    },
    {
      key: "type",
      header: "Type",
      cell: (row) => (
        row.isSuperAdmin
          ? <Badge variant="warning">Super Admin</Badge>
          : <Badge variant="default">User</Badge>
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
        !row.isSuperAdmin && (
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => { e.stopPropagation(); toggleActive(row); }}
          >
            {row.isActive ? "Disable" : "Enable"}
          </Button>
        )
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[var(--color-fg)]">Users</h1>
          <p className="text-sm text-[var(--color-muted)] mt-0.5">
            {users.length} total user{users.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Input
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full sm:w-64"
        />
      </div>

      {loading ? (
        <PageLoader />
      ) : filtered.length === 0 ? (
        <EmptyState icon="👤" title="No users found" description={search ? "Try a different search" : "No users yet"} />
      ) : (
        <DataTable columns={columns} data={filtered} keyExtractor={(r) => r.id} />
      )}
    </div>
  );
}