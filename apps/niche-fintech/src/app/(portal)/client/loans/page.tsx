"use client";

import { useEffect, useState } from "react";
import { Badge, Button, Drawer, Input, Textarea, DataTable, PageLoader, EmptyState } from "@nexus/ui";
import { useForm } from "react-hook-form";
import { apiFetch } from "@/lib/api";
import type { Column } from "@nexus/ui";

interface Loan {
  id: string;
  amount: number;
  purpose: string;
  status: string;
  interestRate?: number;
  termMonths?: number;
  createdAt: string;
  draws: { id: string; amount: number; status: string }[];
}

interface ApplyForm { amount: number; purpose: string }

const STATUS_VARIANT: Record<string, any> = {
  PENDING: "warning", APPROVED: "info", FUNDED: "success", CLOSED: "default", REJECTED: "danger",
};

export default function ClientLoansPage() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const [applyOpen, setApplyOpen] = useState(false);
  const [applying, setApplying] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<ApplyForm>();

  const load = () => {
    apiFetch<{ data: Loan[] }>("/fintech/loans")
      .then((r) => setLoans(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const onApply = async (data: ApplyForm) => {
    setApplying(true);
    try {
      await apiFetch("/fintech/loans", {
        method: "POST",
        body: { amount: Number(data.amount), purpose: data.purpose },
      });
      reset();
      setApplyOpen(false);
      load();
    } catch (err: any) {
      console.error(err.message);
    } finally {
      setApplying(false);
    }
  };

  const columns: Column<Loan>[] = [
    {
      key: "purpose",
      header: "Purpose",
      cell: (r) => <span className="font-medium text-[var(--color-fg)]">{r.purpose}</span>,
    },
    {
      key: "amount",
      header: "Amount",
      cell: (r) => <span className="font-semibold text-[var(--color-accent)]">${r.amount.toLocaleString()}</span>,
    },
    {
      key: "details",
      header: "Rate / Term",
      cell: (r) => r.interestRate ? `${r.interestRate}% / ${r.termMonths}mo` : "—",
    },
    {
      key: "draws",
      header: "Draws",
      cell: (r) => (
        <span className="text-[var(--color-fg)]">{(r.draws ?? []).length}</span>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (r) => <Badge variant={STATUS_VARIANT[r.status] ?? "default"} dot>{r.status}</Badge>,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-xl font-bold text-[var(--color-fg)]">My Loans</h1>
        <Button size="sm" onClick={() => setApplyOpen(true)}>+ Apply</Button>
      </div>

      {loading ? <PageLoader /> : loans.length === 0 ? (
        <EmptyState
          icon="💰"
          title="No loan applications yet"
          description="Submit your first loan application to get started."
          action={<Button size="sm" onClick={() => setApplyOpen(true)}>Apply Now</Button>}
        />
      ) : (
        <DataTable columns={columns} data={loans} keyExtractor={(r) => r.id} />
      )}

      <Drawer open={applyOpen} onClose={() => setApplyOpen(false)} title="Apply for Loan">
        <form onSubmit={handleSubmit(onApply)} className="flex flex-col gap-4">
          <Input
            label="Loan Amount ($)"
            type="number"
            placeholder="50000"
            error={errors.amount?.message}
            {...register("amount", {
              required: "Amount is required",
              min: { value: 1000, message: "Minimum $1,000" },
            })}
          />
          <Textarea
            label="Purpose"
            placeholder="Describe what you need the loan for..."
            rows={4}
            error={errors.purpose?.message}
            {...register("purpose", { required: "Purpose is required" })}
          />
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="ghost" className="flex-1" onClick={() => setApplyOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={applying} className="flex-1">
              Submit Application
            </Button>
          </div>
        </form>
      </Drawer>
    </div>
  );
}