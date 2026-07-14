"use client";

import { Card, Badge, DataTable } from "@nexus/ui";
import type { Column } from "@nexus/ui";
import { FileText, Activity } from "lucide-react";

interface MedRecord { id: string; type: string; title: string; provider: string; date: string; category: "LAB" | "VISIT" | "IMAGING" | "PROCEDURE"; }

const RECORDS: MedRecord[] = [
  { id: "R-001", type: "Annual Physical",         title: "Annual Physical Exam",           provider: "Dr. Chen",      date: "Jun 28, 2026", category: "VISIT"     },
  { id: "R-002", type: "Blood Panel",             title: "Complete Blood Count (CBC)",      provider: "LabCorp",       date: "Jun 28, 2026", category: "LAB"       },
  { id: "R-003", type: "Blood Panel",             title: "Lipid Panel",                    provider: "LabCorp",       date: "Jun 28, 2026", category: "LAB"       },
  { id: "R-004", type: "Consultation",            title: "Blood Pressure Follow-up",       provider: "Dr. Rodriguez", date: "May 15, 2026", category: "VISIT"     },
  { id: "R-005", type: "Chest X-Ray",             title: "Chest Radiograph PA/Lateral",    provider: "RadCenter",     date: "Mar 10, 2026", category: "IMAGING"   },
  { id: "R-006", type: "ECG",                     title: "12-Lead Electrocardiogram",      provider: "Dr. Chen",      date: "Mar 10, 2026", category: "PROCEDURE" },
  { id: "R-007", type: "Consultation",            title: "Initial Consultation",           provider: "Dr. Rodriguez", date: "Jan 05, 2026", category: "VISIT"     },
  { id: "R-008", type: "HbA1c",                   title: "Glycated Hemoglobin Test",       provider: "LabCorp",       date: "Jan 05, 2026", category: "LAB"       },
];

const CAT_COLORS: Record<string, string> = { LAB: "#10b981", VISIT: "#0EA5E9", IMAGING: "#f59e0b", PROCEDURE: "#a78bfa" };
const CAT_VARIANT: Record<string, any>   = { LAB: "success", VISIT: "info", IMAGING: "warning", PROCEDURE: "default" };

type RecordRow = MedRecord;

const columns: Column<RecordRow>[] = [
  {
    key: "title", header: "Record",
    cell: r => (
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg shrink-0"
          style={{ background: `color-mix(in srgb, ${CAT_COLORS[r.category]} 12%, transparent)`, color: CAT_COLORS[r.category] }}>
          {r.category === "LAB" ? <Activity size={14} /> : <FileText size={14} />}
        </div>
        <div>
          <p className="text-sm font-medium text-[var(--color-fg)]">{r.title}</p>
          <p className="text-[10px] text-[var(--color-muted)]">{r.type}</p>
        </div>
      </div>
    ),
  },
  { key: "provider", header: "Provider",  cell: r => <span className="text-sm text-[var(--color-muted)]">{r.provider}</span> },
  { key: "date",     header: "Date",      sortKey: "date", cell: r => <span className="text-sm tabular-nums text-[var(--color-muted)]">{r.date}</span> },
  { key: "category", header: "Category",  align: "right", cell: r => <Badge variant={CAT_VARIANT[r.category]}>{r.category}</Badge> },
];

export default function PatientRecordsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-fg)]">Medical Records</h1>
        <p className="text-sm text-[var(--color-muted)] mt-0.5">Your complete health history and documents</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {["LAB","VISIT","IMAGING","PROCEDURE"].map(cat => {
          const count = RECORDS.filter((r: MedRecord) => r.category === cat).length;
          return (
            <Card key={cat} className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                style={{ background: `color-mix(in srgb, ${CAT_COLORS[cat]} 14%, transparent)`, color: CAT_COLORS[cat] }}>
                {cat === "LAB" ? <Activity size={15} /> : <FileText size={15} />}
              </div>
              <div>
                <p className="text-xl font-bold text-[var(--color-fg)] tabular-nums leading-none">{count}</p>
                <p className="text-xs text-[var(--color-muted)] mt-0.5">{cat.charAt(0)+cat.slice(1).toLowerCase()}</p>
              </div>
            </Card>
          );
        })}
      </div>

      <DataTable columns={columns} data={RECORDS} keyExtractor={r => r.id}
        searchPlaceholder="Search records…" defaultSort={{ key: "date", dir: "desc" }} />
    </div>
  );
}
