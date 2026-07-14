"use client";

import { useEffect, useState } from "react";
import { Button, Badge, DataTable, Alert, PageLoader } from "@nexus/ui";
import { apiFetch } from "@/lib/api";
import type { Column } from "@nexus/ui";

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  nicheId: string;
  isActive: boolean;
  isSuperAdmin: boolean;
}

export default function ImpersonatePage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [impersonating, setImpersonating] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ data: User[] }>("/users")
      .then((res) => setUsers(res.data.filter((u) => !u.isSuperAdmin)))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleImpersonate = async (userId: string) => {
    setImpersonating(userId);
    try {
      const res = await apiFetch<{ data: { accessToken: string } }>(
        `/super-admin/impersonate/${userId}`,
        { method: "POST" }
      );
      setToken(res.data.accessToken);
    } catch (err: any) {
      console.error(err.message);
    } finally {
      setImpersonating(null);
    }
  };

  const copyToken = () => {
    if (!token) return;
    navigator.clipboard.writeText(token);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const columns: Column<User>[] = [
    {
      key: "user",
      header: "User",
      cell: (row) => (
        <div>
          <p className="font-medium text-[var(--color-fg)]">{row.firstName} {row.lastName}</p>
          <p className="text-xs text-[var(--color-muted)]">{row.email}</p>
        </div>
      ),
    },
    {
      key: "niche",
      header: "Niche",
      cell: (row) => <Badge variant="info" className="capitalize">{row.nicheId}</Badge>,
    },
    {
      key: "actions",
      header: "",
      width: "120px",
      cell: (row) => (
        <Button
          size="sm"
          variant="outline"
          loading={impersonating === row.id}
          onClick={() => handleImpersonate(row.id)}
        >
          Get Token
        </Button>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold text-[var(--color-fg)]">Impersonate User</h1>
        <p className="text-sm text-[var(--color-muted)] mt-0.5">
          Generate a temporary 1-hour access token to act as any user
        </p>
      </div>

      {token && (
        <Alert variant="success" onClose={() => setToken(null)}>
          <div className="flex items-center gap-3">
            <span className="flex-1 font-mono text-xs break-all">{token}</span>
            <Button size="sm" variant="ghost" onClick={copyToken}>
              {copied ? "Copied!" : "Copy"}
            </Button>
          </div>
        </Alert>
      )}

      {loading ? <PageLoader /> : (
        <DataTable columns={columns} data={users} keyExtractor={(r) => r.id} />
      )}
    </div>
  );
}