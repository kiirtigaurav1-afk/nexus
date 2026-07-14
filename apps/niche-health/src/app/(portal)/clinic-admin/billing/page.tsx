"use client";

import { StatCard, Card, CardHeader, CardTitle, Badge } from "@nexus/ui";
import { CreditCard, TrendingUp, DollarSign, Clock } from "lucide-react";

const INVOICES = [
  { id: "INV-001", patient: "Emily Carter",    amount: 150, date: "Jul 10, 2026", status: "PAID",    method: "Card" },
  { id: "INV-002", patient: "Marcus Williams", amount: 160, date: "Jul 10, 2026", status: "PAID",    method: "Insurance" },
  { id: "INV-003", patient: "Priya Patel",     amount: 200, date: "Jul 03, 2026", status: "PAID",    method: "Card" },
  { id: "INV-004", patient: "Noah Robinson",   amount: 150, date: "Jul 05, 2026", status: "UNPAID",  method: "—" },
  { id: "INV-005", patient: "Olivia Bennett",  amount: 400, date: "Jun 20, 2026", status: "PAID",    method: "Insurance" },
  { id: "INV-006", patient: "Ethan Hughes",    amount: 120, date: "Jun 15, 2026", status: "PENDING", method: "Insurance" },
  { id: "INV-007", patient: "Demo Patient",    amount: 200, date: "Jun 10, 2026", status: "PAID",    method: "Card" },
];

const STATUS_VARIANT: Record<string, any> = { PAID: "success", UNPAID: "danger", PENDING: "warning" };
const totalRevenue = INVOICES.filter(i=>i.status==="PAID").reduce((s,i)=>s+i.amount,0);
const pending      = INVOICES.filter(i=>i.status!=="PAID").reduce((s,i)=>s+i.amount,0);

export default function ClinicAdminBillingPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-fg)]">Billing</h1>
        <p className="text-sm text-[var(--color-muted)] mt-0.5">Clinic revenue and payment tracking</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Collected"      value={`$${totalRevenue.toLocaleString()}`} icon={<DollarSign size={15}/>} delta="This month"       deltaPositive />
        <StatCard label="Outstanding"    value={`$${pending.toLocaleString()}`}      icon={<Clock      size={15}/>} delta="Awaiting payment" deltaPositive={pending===0} />
        <StatCard label="Monthly Growth" value="+10.2%"                              icon={<TrendingUp size={15}/>} delta="vs last month"    deltaPositive />
        <StatCard label="Payment Method" value="68% Card"                            icon={<CreditCard size={15}/>} delta="32% Insurance"    deltaPositive />
      </div>

      <Card>
        <CardHeader><CardTitle>Recent Invoices</CardTitle></CardHeader>
        <div className="flex flex-col divide-y divide-[color-mix(in_srgb,var(--color-border)_45%,transparent)] mt-3">
          {INVOICES.map(inv => (
            <div key={inv.id} className="flex items-center gap-4 py-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-[var(--color-fg)]">{inv.patient}</p>
                  <span className="text-[10px] text-[var(--color-muted)]">{inv.id}</span>
                </div>
                <p className="text-xs text-[var(--color-muted)]">{inv.date} · {inv.method}</p>
              </div>
              <span className="text-sm font-semibold tabular-nums text-[var(--color-fg)] shrink-0">${inv.amount}</span>
              <Badge variant={STATUS_VARIANT[inv.status]} dot>{inv.status}</Badge>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <CardHeader><CardTitle>Subscription</CardTitle></CardHeader>
        <div className="mt-3 flex items-center justify-between flex-wrap gap-4 rounded-xl p-4"
          style={{ background: "color-mix(in srgb, var(--color-accent) 6%, transparent)", border: "1px solid color-mix(in srgb, var(--color-accent) 20%, transparent)" }}>
          <div>
            <p className="text-sm font-semibold text-[var(--color-fg)]">Professional Plan</p>
            <p className="text-xs text-[var(--color-muted)]">Up to 10 practitioners · Unlimited patients · Priority support</p>
            <p className="text-xs text-[var(--color-muted)] mt-0.5">Renews Aug 1, 2026 · $299/month</p>
          </div>
          <Badge variant="success" dot>Active</Badge>
        </div>
      </Card>
    </div>
  );
}
