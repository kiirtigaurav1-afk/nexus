"use client";

import { Card, CardHeader, CardTitle, DataTable, Badge } from "@nexus/ui";
import type { Column } from "@nexus/ui";
import { Activity, Heart, Wind, Thermometer, Scale } from "lucide-react";

const VITALS_HISTORY = [
  { id: "1", date: "Jun 28, 2026", bp: "118/76", hr: 72, o2: 99, temp: 37.0, weight: 68.5, recorded_by: "Dr. Chen" },
  { id: "2", date: "May 15, 2026", bp: "122/80", hr: 76, o2: 98, temp: 37.1, weight: 68.0, recorded_by: "Dr. Chen" },
  { id: "3", date: "Mar 10, 2026", bp: "124/82", hr: 78, o2: 97, temp: 36.9, weight: 67.5, recorded_by: "Dr. Rodriguez" },
  { id: "4", date: "Jan 05, 2026", bp: "126/84", hr: 80, o2: 98, temp: 37.2, weight: 69.0, recorded_by: "Dr. Rodriguez" },
];

const CURRENT = VITALS_HISTORY[0]!;

const VITAL_CARDS = [
  { label: "Blood Pressure", value: CURRENT.bp,             unit: "mmHg", icon: <Heart     size={16} />, color: "#f87171", status: "normal"  },
  { label: "Heart Rate",     value: String(CURRENT.hr),     unit: "bpm",  icon: <Activity  size={16} />, color: "#0EA5E9", status: "normal"  },
  { label: "O₂ Saturation",  value: String(CURRENT.o2),     unit: "%",    icon: <Wind      size={16} />, color: "#10b981", status: "normal"  },
  { label: "Temperature",    value: String(CURRENT.temp),   unit: "°C",   icon: <Thermometer size={16}/>, color: "#f59e0b",status: "normal"  },
  { label: "Weight",         value: String(CURRENT.weight), unit: "kg",   icon: <Scale     size={16} />, color: "#a78bfa", status: "stable"  },
];

type VitalRow = typeof VITALS_HISTORY[0];

const columns: Column<VitalRow>[] = [
  { key: "date",        header: "Date",             cell: r => <span className="text-sm font-medium text-[var(--color-fg)]">{r.date}</span> },
  { key: "bp",          header: "Blood Pressure",   cell: r => <span className="text-sm tabular-nums">{r.bp} mmHg</span> },
  { key: "hr",          header: "Heart Rate",       cell: r => <span className="text-sm tabular-nums">{r.hr} bpm</span> },
  { key: "o2",          header: "O₂ Sat",           cell: r => <span className="text-sm tabular-nums">{r.o2}%</span> },
  { key: "temp",        header: "Temp",             cell: r => <span className="text-sm tabular-nums">{r.temp}°C</span> },
  { key: "weight",      header: "Weight",           cell: r => <span className="text-sm tabular-nums">{r.weight} kg</span> },
  { key: "recorded_by", header: "Recorded By",      cell: r => <span className="text-sm text-[var(--color-muted)]">{r.recorded_by}</span> },
];

export default function PatientVitalsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-fg)]">My Vitals</h1>
        <p className="text-sm text-[var(--color-muted)] mt-0.5">Track your health measurements over time</p>
      </div>

      <div className="flex items-center gap-2 text-sm text-[var(--color-muted)]">
        <span>Last recorded: <strong className="text-[var(--color-fg)]">{CURRENT.date}</strong></span>
        <span>·</span>
        <span>by {CURRENT.recorded_by}</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {VITAL_CARDS.map(v => (
          <Card key={v.label} className="flex flex-col gap-3">
            <div className="flex items-start justify-between">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-[var(--color-muted)]">{v.label}</p>
              <div className="flex h-7 w-7 items-center justify-center rounded-lg"
                style={{ background: `color-mix(in srgb, ${v.color} 14%, transparent)`, color: v.color }}>
                {v.icon}
              </div>
            </div>
            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-bold tabular-nums" style={{ color: "var(--color-fg)" }}>{v.value}</span>
                <span className="text-xs text-[var(--color-muted)]">{v.unit}</span>
              </div>
              <Badge variant={v.status === "normal" ? "success" : "default"} className="mt-1.5">{v.status}</Badge>
            </div>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader><CardTitle>BP Trend</CardTitle></CardHeader>
        <div className="flex items-end gap-3 mt-4" style={{ height: 80 }}>
          {[126, 124, 122, 118].map((val, i) => (
            <div key={i} className="flex flex-1 flex-col items-center gap-1">
              <span className="text-[10px] tabular-nums text-[var(--color-accent)]">{val}</span>
              <div className="w-full rounded-t transition-all" style={{ height: `${(val / 130) * 64}px`, background: "var(--color-accent)", opacity: 0.4 + (i / 4) * 0.6 }} />
              <span className="text-[10px] text-[var(--color-muted)]">{["Jan","Mar","May","Jun"][i]}</span>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[11px] text-[var(--color-muted)]">Systolic blood pressure trend — improving ↓</p>
      </Card>

      <DataTable columns={columns} data={VITALS_HISTORY} keyExtractor={r => r.id}
        searchable={false} emptyState="No vitals recorded yet" />
    </div>
  );
}
