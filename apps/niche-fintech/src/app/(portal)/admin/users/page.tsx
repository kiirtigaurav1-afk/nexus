"use client";

import { useCallback, useState } from "react";
import {
  Badge, Button, DataTable, Drawer, Input, ActionMenu,
  type Column, type QueryParams, type TablePage,
} from "@nexus/ui";
import { toast } from "@nexus/ui";
import { useForm } from "react-hook-form";
import { apiFetch } from "@/lib/api";
import { useAuthStore } from "@nexus/auth";
import { UserPlus, Pencil, ShieldCheck, Ban, Trash2 } from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface User {
  _id?: string;
  id?: string;
  email: string;
  firstName: string;
  lastName: string;
  isActive: boolean;
  createdAt: string;
  lastLoginAt?: string;
  roles: string[];
}

interface PaginationMeta {
  hasMore: boolean;
  nextCursor: string | null;
  total: number;
}

interface CreateForm {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

// ─── Config ───────────────────────────────────────────────────────────────────

const ROLE_VARIANT: Record<string, "info" | "warning" | "success" | "default"> = {
  ADMIN:       "warning",
  MANAGER:     "info",
  CLIENT:      "success",
  SUPER_ADMIN: "danger" as any,
};

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AdminUsersPage() {
  const { tenantId } = useAuthStore();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [creating, setCreating]     = useState(false);
  const [fetchKey, setFetchKey]     = useState(0);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<CreateForm>();

  // ── Server fetch ──
  const fetchUsers = useCallback(
    async (params: QueryParams): Promise<TablePage<User>> => {
      const qs = new URLSearchParams();
      if (tenantId)         qs.set("tenantId",  tenantId);
      if (params.search)    qs.set("search",    params.search);
      if (params.sortBy)    qs.set("sortBy",    params.sortBy);
      if (params.sortOrder) qs.set("sortOrder", params.sortOrder);
      if (params.cursor)    qs.set("cursor",    params.cursor);
      qs.set("limit", String(params.limit ?? 20));

      const r = await apiFetch<{ data: User[]; pagination: PaginationMeta }>(
        `/users?${qs}`,
      );
      return { data: r.data, pagination: r.pagination };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tenantId, fetchKey],
  );

  // ── Create ──
  const onCreate = async (data: CreateForm) => {
    setCreating(true);
    try {
      await apiFetch("/users", {
        method: "POST",
        body: { ...data, tenantId, role: "CLIENT" },
      });
      reset();
      setDrawerOpen(false);
      setFetchKey((k) => k + 1);
      toast.success("User invited", `${data.firstName} ${data.lastName} can now log in.`);
    } catch (err: any) {
      toast.error("Could not create user", err?.message ?? "Please try again.");
    } finally {
      setCreating(false);
    }
  };

  // ── Columns ──
  const columns: Column<User>[] = [
    {
      key:     "name",
      header:  "User",
      sortKey: "firstName",
      cell: (r) => (
        <div className="flex items-center gap-3">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold leading-none"
            style={{
              background: "color-mix(in srgb, var(--color-accent) 14%, transparent)",
              color:      "var(--color-accent)",
            }}
          >
            {r.firstName?.[0]?.toUpperCase()}{r.lastName?.[0]?.toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium truncate" style={{ color: "var(--color-fg)" }}>
              {r.firstName} {r.lastName}
            </p>
            <p className="text-xs truncate" style={{ color: "var(--color-muted)" }}>
              {r.email}
            </p>
          </div>
        </div>
      ),
    },
    {
      key:     "role",
      header:  "Role",
      sortKey: "roles",
      cell: (r) => {
        const role = r.roles?.[0] ?? "—";
        return <Badge variant={ROLE_VARIANT[role] ?? "default"}>{role}</Badge>;
      },
    },
    {
      key:    "status",
      header: "Status",
      cell:   (r) => (
        <Badge variant={r.isActive ? "success" : "default"} dot>
          {r.isActive ? "Active" : "Inactive"}
        </Badge>
      ),
    },
    {
      key:     "lastLogin",
      header:  "Last Login",
      sortKey: "lastLoginAt",
      cell: (r) => (
        <span className="text-sm" style={{ color: "var(--color-muted)" }}>
          {r.lastLoginAt
            ? new Date(r.lastLoginAt).toLocaleDateString("en-US", {
                month: "short", day: "numeric", year: "numeric",
              })
            : <span style={{ opacity: 0.45 }}>Never</span>}
        </span>
      ),
    },
    {
      key:     "joined",
      header:  "Joined",
      sortKey: "createdAt",
      cell: (r) => (
        <span className="text-sm" style={{ color: "var(--color-muted)" }}>
          {new Date(r.createdAt).toLocaleDateString("en-US", {
            month: "short", day: "numeric", year: "numeric",
          })}
        </span>
      ),
    },
    {
      key:    "actions",
      header: "",
      align:  "right",
      width:  52,
      cell: (r) => (
        <ActionMenu
          align="right"
          items={[
            {
              label:   "Edit",
              icon:    <Pencil size={13} />,
              onClick: () => toast.info("Edit user", `${r.firstName} ${r.lastName}`),
            },
            {
              label:   r.isActive ? "Deactivate" : "Activate",
              icon:    r.isActive ? <Ban size={13} /> : <ShieldCheck size={13} />,
              onClick: () => toast.info(
                r.isActive ? "User deactivated" : "User activated",
                `${r.firstName} ${r.lastName}`,
              ),
            },
            "---",
            {
              label:   "Delete",
              icon:    <Trash2 size={13} />,
              variant: "danger",
              onClick: () => toast.error("Delete user", `${r.firstName} ${r.lastName} — not implemented`),
            },
          ]}
        />
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Page header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "var(--color-fg)" }}>
            Users
          </h1>
          <p className="text-sm mt-0.5" style={{ color: "var(--color-muted)" }}>
            Manage portal members and their access
          </p>
        </div>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        fetchFn={fetchUsers}
        keyExtractor={(r) => (r._id ?? r.id)!}
        searchable
        searchPlaceholder="Search by name or email…"
        pageSize={20}
        showIndex
        defaultSort={{ key: "joined", dir: "desc" }}
        toolbar={
          <Button size="sm" onClick={() => setDrawerOpen(true)}>
            <UserPlus size={14} />
            Invite User
          </Button>
        }
      />

      {/* Invite drawer */}
      <Drawer
        open={drawerOpen}
        onClose={() => { setDrawerOpen(false); reset(); }}
        title="Invite User"
        description="New member will be able to log in immediately."
        footer={
          <div className="flex gap-3 w-full">
            <Button
              type="button"
              variant="ghost"
              className="flex-1"
              onClick={() => { setDrawerOpen(false); reset(); }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="invite-form"
              loading={creating}
              className="flex-1"
            >
              Create User
            </Button>
          </div>
        }
      >
        <form id="invite-form" onSubmit={handleSubmit(onCreate)} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="First Name"
              placeholder="John"
              error={errors.firstName?.message}
              {...register("firstName", { required: "Required" })}
            />
            <Input
              label="Last Name"
              placeholder="Smith"
              error={errors.lastName?.message}
              {...register("lastName", { required: "Required" })}
            />
          </div>
          <Input
            label="Email"
            type="email"
            placeholder="john@company.com"
            error={errors.email?.message}
            {...register("email", { required: "Email required" })}
          />
          <Input
            label="Temporary Password"
            type="password"
            placeholder="Min 8 characters"
            error={errors.password?.message}
            {...register("password", {
              required:  "Password required",
              minLength: { value: 8, message: "Min 8 characters" },
            })}
          />
        </form>
      </Drawer>
    </div>
  );
}