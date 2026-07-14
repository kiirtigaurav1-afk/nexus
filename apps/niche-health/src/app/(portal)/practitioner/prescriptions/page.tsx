"use client";

import { useState } from "react";
import { Badge, Button, DataTable } from "@nexus/ui";
import type { Column } from "@nexus/ui";
import { ClipboardList } from "lucide-react";

interface Rx { id: string; patient: string; medication: string; dosage: string; frequency: string; condition: string; prescribedOn: string; refillsTotal: number; status: "ACTIVE"|"EXPIRED"|"DISCONTINUED" }

const PRESCRIPTIONS: Rx[] = [
  { id: "RX-101", patient: "Emily Carter",    medication: "Vitamin D3",    dosage: "2000IU", frequency: "Once daily",  condition: "Supplement",        prescribedOn: "Jul 10, 2026", refillsTotal: 6, status: "ACTIVE"       },
  { id: "RX-102", patient: "Marcus Williams", medication: "Metformin",     dosage: "500mg",  frequency: "Twice daily", condition: "Type 2 Diabetes",   prescribedOn: "Jun 28, 2026", refillsTotal: 3, status: "ACTIVE"       },
  { id: "RX-103", patient: "Noah Robinson",   medication: "Lisinopril",    dosage: "10mg",   frequency: "Once daily",  condition: "Hypertension",      prescribedOn: "Jun 15, 2026", refillsTotal: 5, status: "ACTIVE"       },
  { id: "RX-104", patient: "Liam Walker",     medication: "Ibuprofen",     dosage: "400mg",  frequency: "As needed",   condition: "Back pain",         prescribedOn: "Jul 03, 2026", refillsTotal: 2, status: "ACTIVE"       },
  { id: "RX-105", patient: "Demo Patient",    medication: "Lisinopril",    dosage: "10mg",   frequency: "Once daily",  condition: "Hypertension",      prescribedOn: "May 15, 2026", refillsTotal: 5, status: "ACTIVE"       },
  { id: "RX-106", patient: "Sophia Adams",    medication: "Amoxicillin",   dosage: "500mg",  frequency: "Three daily", condition: "Post-procedure",    prescribedOn: "Jun 28, 2026", refillsTotal: 1, status: "EXPIRED"      },
  { id: "RX-107", patient: "Ava Foster",      medication: "Naproxen",      dosage: "250mg",  frequency: "Twice daily", condition: "Shoulder pain",     prescribedOn: "May 20, 2026", refillsTotal: 2, status: "DISCONTINUED" },
];

const STATUS_VARIANT: Record<string, any> = { ACTIVE: "success", EXPIRED: "default", DISCONTINUED: "danger" };

const columns: Column<Rx>[] = [
  { key: "patient",    header: "Patient",      sortKey: "patient",  cell: r => <span className="text-sm font-medium text-[var(--color-fg)]">{r.patient}</span> },
  { key: "medication", header: "Medication",
    cell: r => (
      <div className="flex items-center gap-2.5">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg shrink-0"
          style={{ background: "color-mix(in srgb, var(--color-accent) 10%, transparent)", color: "var(--color-accent)" }}>
          <ClipboardList size={13} />
        </div>
        <div><p className="text-sm font-medium text-[var(--color-fg)]">{r.medication} <span className="font-normal text-[var(--color-muted)]">{r.dosage}</span></p><p className="text-[10px] text-[var(--color-muted)]">{r.condition}</p></div>
      </div>
    ),
  },
  { key: "frequency",   header: "Frequency",   cell: r => <span className="text-sm text-[var(--color-muted)]">{r.frequency}</span> },
  { key: "prescribedOn",header: "Prescribed",  sortKey: "prescribedOn", cell: r => <span className="text-sm tabular-nums text-[var(--color-muted)]">{r.prescribedOn}</span> },
  { key: "refills",     header: "Refills",     align: "right", cell: r => <span className="text-sm tabular-nums">{r.refillsTotal}</span> },
  { key: "status",      header: "Status",      align: "right", cell: r => <Badge variant={STATUS_VARIANT[r.status]} dot>{r.status}</Badge> },
];

export default function PractitionerPrescriptionsPage() {
  const active = PRESCRIPTIONS.filter(r => r.status === "ACTIVE").length;
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-fg)]">Prescriptions</h1>
          <p className="text-sm text-[var(--color-muted)] mt-0.5">Prescriptions you have written</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="rounded-full px-3 py-1 text-sm font-semibold" style={{ background: "color-mix(in srgb, var(--color-accent) 12%, transparent)", color: "var(--color-accent)" }}>{active} Active</span>
          <Button size="sm">+ New Prescription</Button>
        </div>
      </div>
      <DataTable columns={columns} data={PRESCRIPTIONS} keyExtractor={r => r.id}
        searchPlaceholder="Search prescriptions…" defaultSort={{ key: "prescribedOn", dir: "desc" }} />
    </div>
  );
}
