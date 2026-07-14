"use client";

import { StatCard, Card, CardHeader, CardTitle, Badge, DataTable } from "@nexus/ui";
import type { Column } from "@nexus/ui";
import { Receipt, CreditCard, Clock, CheckCircle2 } from "lucide-react";

interface Invoice {
  id: string; date: string; description: string; provider: string;
  amount: number; covered: number; due: number;
  method: string; status: "PAID" | "PENDING" | "OVERDUE";
}

const INVOICES: Invoice[] = [
  { id: "INV-2026-007", date: "Jul 10, 2026", description: "Annual Physical Exam",      provider: "Dr. Demo Practitioner", amount: 200,  covered: 160, due: 40,  method: "Insurance",  status: "PENDING" },
  { id: "INV-2026-006", date: "Jul 12, 2026", description: "Cardiac Follow-up (Virtual)",provider: "Dr. Sarah Chen",       amount: 120,  covered: 96,  due: 24,  method: "—",          status: "PENDING" },
  { id: "INV-2026-005", date: "Jun 28, 2026", description: "Annual Checkup",            provider: "Dr. Demo Practitioner", amount: 200,  covered: 160, due: 40,  method: "Card ••4242", status: "PAID"    },
  { id: "INV-2026-004", date: "May 15, 2026", description: "Blood Pressure Consultation",provider: "Dr. Rodriguez",        amount: 150,  covered: 120, due: 30,  method: "Card ••4242", status: "PAID"    },
  { id: "INV-2026-003", date: "Jun 10, 2026", description: "Procedure — Cancelled",     provider: "Dr. James Park",        amount: 350,  covered: 0,   due: 0,   method: "Refunded",    status: "PAID"    },
  { id: "INV-2026-002", date: "Mar 10, 2026", description: "12-Lead ECG",              provider: "Dr. Demo Practitioner", amount: 180,  covered: 144, due: 36,  method: "Card ••4242", status: "PAID"    },
  { id: "INV-2026-001", date: "Jan 05, 2026", description: "Initial Consultation",      provider: "Dr. Rodriguez",         amount: 150,  covered: 120, due: 30,  method: "Card ••4242", status: "PAID"    },
];

const STATUS_VARIANT: Record<string, any> = { PAID: "success", PENDING: "warning", OVERDUE: "danger" };

const totalPaid    = INVOICES.filter(i => i.status === "PAID").reduce((s, i) => s + i.due, 0);
const totalPending = INVOICES.filter(i => i.status !== "PAID").reduce((s, i) => s + i.due, 0);
const totalCovered = INVOICES.filter(i => i.status === "PAID").reduce((s, i) => s + i.covered, 0);

const columns: Column<Invoice>[] = [
  {
    key: "description", header: "Service",
    cell: r => (
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg shrink-0"
          style={{ background: "color-mix(in srgb, var(--color-accent) 10%, transparent)", color: "var(--color-accent)" }}>
          <Receipt size={14} />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-[var(--color-fg)] truncate">{r.description}</p>
          <p className="text-[10px] text-[var(--color-muted)]">{r.provider}</p>
        </div>
      </div>
    ),
  },
  { key: "date",    header: "Date",     sortKey: "date",   cell: r => <span className="text-sm tabular-nums text-[var(--color-muted)]">{r.date}</span> },
  { key: "amount",  header: "Total",    align: "right",    cell: r => <span className="text-sm tabular-nums">${r.amount}</span> },
  { key: "covered", header: "Covered",  align: "right",    cell: r => <span className="text-sm tabular-nums" style={{ color: "#10b981" }}>${r.covered}</span> },
  { key: "due",     header: "Your Share",align: "right",   cell: r => <span className="text-sm tabular-nums font-semibold text-[var(--color-fg)]">${r.due}</span> },
  { key: "method",  header: "Payment",                     cell: r => <span className="text-sm text-[var(--color-muted)]">{r.method}</span> },
  { key: "status",  header: "Status",   align: "right",    cell: r => <Badge variant={STATUS_VARIANT[r.status]} dot>{r.status}</Badge> },
];

export default function PatientBillingPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-fg)]">Billing</h1>
        <p className="text-sm text-[var(--color-muted)] mt-0.5">Your invoices and payment history</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Amount Paid"      value={`$${totalPaid}`}    icon={<CheckCircle2 size={15} />} delta="Your out-of-pocket" deltaPositive />
        <StatCard label="Insurance Covered"value={`$${totalCovered}`} icon={<CreditCard   size={15} />} delta="By your plan"        deltaPositive />
        <StatCard label="Due Now"          value={`$${totalPending}`} icon={<Clock        size={15} />} delta="Awaiting payment"    deltaPositive={totalPending === 0} />
      </div>

      {totalPending > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Outstanding Balance</CardTitle>
              <span className="text-lg font-black tabular-nums" style={{ color: "#f59e0b" }}>${totalPending}</span>
            </div>
          </CardHeader>
          <div className="mt-3 flex flex-col gap-2">
            {INVOICES.filter(i => i.status !== "PAID").map(inv => (
              <div key={inv.id} className="flex items-center justify-between rounded-xl p-3"
                style={{ background: "color-mix(in srgb, #f59e0b 6%, transparent)", border: "1px solid color-mix(in srgb, #f59e0b 20%, transparent)" }}>
                <div>
                  <p className="text-sm font-medium text-[var(--color-fg)]">{inv.description}</p>
                  <p className="text-xs text-[var(--color-muted)]">{inv.date} · {inv.provider}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold tabular-nums text-[var(--color-fg)]">${inv.due}</span>
                  <button className="rounded-lg px-3 py-1.5 text-xs font-semibold transition-all"
                    style={{ background: "var(--color-accent)", color: "var(--color-accent-fg)" }}>
                    Pay Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      <DataTable columns={columns} data={INVOICES} keyExtractor={r => r.id}
        searchPlaceholder="Search invoices…" defaultSort={{ key: "date", dir: "desc" }} />
    </div>
  );
}
