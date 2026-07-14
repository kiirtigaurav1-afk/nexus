"use client";

import { Badge, DataTable } from "@nexus/ui";
import type { Column } from "@nexus/ui";
import { ClipboardList } from "lucide-react";

interface Prescription { id: string; medication: string; dosage: string; frequency: string; condition: string; prescribedBy: string; startDate: string; endDate: string | null; refillsLeft: number; status: "ACTIVE" | "EXPIRED" | "DISCONTINUED" }

const PRESCRIPTIONS: Prescription[] = [
  { id: "RX-001", medication: "Metformin",        dosage: "500mg", frequency: "Twice daily", condition: "Type 2 Diabetes",  prescribedBy: "Dr. Chen",      startDate: "Jan 10, 2026", endDate: null,          refillsLeft: 3, status: "ACTIVE"       },
  { id: "RX-002", medication: "Lisinopril",        dosage: "10mg",  frequency: "Once daily",  condition: "Hypertension",     prescribedBy: "Dr. Rodriguez", startDate: "Feb 05, 2026", endDate: null,          refillsLeft: 5, status: "ACTIVE"       },
  { id: "RX-003", medication: "Vitamin D3",        dosage: "2000IU",frequency: "Once daily",  condition: "Supplement",       prescribedBy: "Dr. Chen",      startDate: "Mar 01, 2026", endDate: null,          refillsLeft: 6, status: "ACTIVE"       },
  { id: "RX-004", medication: "Omeprazole",        dosage: "20mg",  frequency: "Once daily",  condition: "GERD",             prescribedBy: "Dr. Park",      startDate: "Nov 10, 2025", endDate: "Feb 10, 2026",refillsLeft: 0, status: "EXPIRED"      },
  { id: "RX-005", medication: "Atorvastatin",      dosage: "20mg",  frequency: "Once daily",  condition: "Cholesterol",      prescribedBy: "Dr. Rodriguez", startDate: "Dec 01, 2025", endDate: "Mar 01, 2026",refillsLeft: 0, status: "DISCONTINUED" },
];

const STATUS_VARIANT: Record<string, any> = { ACTIVE: "success", EXPIRED: "default", DISCONTINUED: "danger" };

type PrescriptionRow = Prescription;

const columns: Column<PrescriptionRow>[] = [
  {
    key: "medication", header: "Medication",
    cell: r => (
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg shrink-0"
          style={{ background: "color-mix(in srgb, var(--color-accent) 10%, transparent)", color: "var(--color-accent)" }}>
          <ClipboardList size={14} />
        </div>
        <div>
          <p className="text-sm font-semibold text-[var(--color-fg)]">{r.medication} <span className="font-normal text-[var(--color-muted)]">{r.dosage}</span></p>
          <p className="text-[10px] text-[var(--color-muted)]">{r.condition}</p>
        </div>
      </div>
    ),
  },
  { key: "frequency",   header: "Frequency",    cell: r => <span className="text-sm text-[var(--color-muted)]">{r.frequency}</span> },
  { key: "prescribedBy",header: "Prescribed By", cell: r => <span className="text-sm text-[var(--color-fg)]">{r.prescribedBy}</span> },
  { key: "startDate",   header: "Start Date",   cell: r => <span className="text-sm text-[var(--color-muted)] tabular-nums">{r.startDate}</span> },
  { key: "refillsLeft", header: "Refills",       align: "right", cell: r => <span className="text-sm tabular-nums" style={{ color: r.refillsLeft === 0 ? "#f87171" : "var(--color-fg)" }}>{r.refillsLeft}</span> },
  { key: "status",      header: "Status",        align: "right", cell: r => <Badge variant={STATUS_VARIANT[r.status]} dot>{r.status}</Badge> },
];

export default function PatientPrescriptionsPage() {
  const active = PRESCRIPTIONS.filter(p => p.status === "ACTIVE").length;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-fg)]">Prescriptions</h1>
          <p className="text-sm text-[var(--color-muted)] mt-0.5">Your current and past prescriptions</p>
        </div>
        <span className="rounded-full px-3 py-1 text-sm font-semibold" style={{ background: "color-mix(in srgb, var(--color-accent) 12%, transparent)", color: "var(--color-accent)" }}>
          {active} Active
        </span>
      </div>

      <DataTable columns={columns} data={PRESCRIPTIONS} keyExtractor={r => r.id}
        searchPlaceholder="Search prescriptions…" defaultSort={{ key: "startDate", dir: "desc" }} />
    </div>
  );
}
