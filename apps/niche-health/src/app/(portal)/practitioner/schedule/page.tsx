"use client";

import { Card, CardHeader, CardTitle, Badge } from "@nexus/ui";

const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const DATES     = ["Jul 7", "Jul 8", "Jul 9", "Jul 10", "Jul 11"];

const SLOTS: Record<string, { patient: string; type: string; color: string }[]> = {
  "Mon": [ { patient: "Liam Walker",     type: "CONSULTATION", color: "#0EA5E9" }, { patient: "Sophia Adams", type: "PROCEDURE", color: "#f59e0b" } ],
  "Tue": [ { patient: "Emily Carter",    type: "CHECKUP",      color: "#a78bfa" } ],
  "Wed": [ { patient: "Demo Patient",    type: "CHECKUP",      color: "#a78bfa" }, { patient: "Noah Robinson", type: "CONSULTATION", color: "#0EA5E9" } ],
  "Thu": [ { patient: "Emily Carter",    type: "CONSULTATION", color: "#0EA5E9" }, { patient: "Marcus Williams", type: "FOLLOW_UP", color: "#10b981" }, { patient: "Priya Patel", type: "CHECKUP", color: "#a78bfa" }, { patient: "Noah Robinson", type: "CONSULTATION", color: "#0EA5E9" }, { patient: "Olivia Bennett", type: "PROCEDURE", color: "#f59e0b" } ],
  "Fri": [ { patient: "Ethan Hughes",    type: "CHECKUP",      color: "#a78bfa" }, { patient: "Ava Foster", type: "FOLLOW_UP", color: "#10b981" } ],
};

const AVAILABILITY = [
  { day: "Monday",    hours: "9:00 AM – 5:00 PM", slots: 2, status: "available" },
  { day: "Tuesday",   hours: "9:00 AM – 1:00 PM", slots: 1, status: "available" },
  { day: "Wednesday", hours: "10:00 AM – 6:00 PM",slots: 2, status: "available" },
  { day: "Thursday",  hours: "9:00 AM – 5:00 PM", slots: 0, status: "full"      },
  { day: "Friday",    hours: "9:00 AM – 3:00 PM", slots: 3, status: "available" },
];

export default function PractitionerSchedulePage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-fg)]">Schedule</h1>
        <p className="text-sm text-[var(--color-muted)] mt-0.5">Week of July 7 – 11, 2026</p>
      </div>

      {/* Weekly calendar grid */}
      <Card noPad>
        <CardHeader className="px-5 pt-5 pb-3">
          <CardTitle>Weekly View</CardTitle>
        </CardHeader>
        <div className="grid grid-cols-5 divide-x divide-[color-mix(in_srgb,var(--color-border)_45%,transparent)] overflow-x-auto">
          {WEEK_DAYS.map((day, i) => (
            <div key={day} className="flex flex-col min-w-[120px]">
              <div className="px-3 py-2.5 text-center border-b" style={{ borderColor: "color-mix(in srgb, var(--color-border) 45%, transparent)", background: "color-mix(in srgb, var(--color-border) 8%, var(--color-surface))" }}>
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-muted)]">{day}</p>
                <p className="text-sm font-semibold text-[var(--color-fg)] mt-0.5">{DATES[i]}</p>
              </div>
              <div className="p-2 flex flex-col gap-1.5 min-h-[140px]">
                {(SLOTS[day] ?? []).map((s, j) => (
                  <div key={j} className="rounded-lg px-2 py-1.5 text-[11px] font-medium truncate"
                    style={{ background: `color-mix(in srgb, ${s.color} 12%, transparent)`, color: s.color }}>
                    {s.patient.split(" ")[0]}
                    <span className="block font-normal text-[10px] opacity-70">{s.type.replace("_"," ")}</span>
                  </div>
                ))}
                {!(SLOTS[day]?.length) && (
                  <p className="text-[10px] text-[var(--color-muted)] text-center mt-4">Free</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Availability settings */}
      <Card>
        <CardHeader><CardTitle>Availability</CardTitle></CardHeader>
        <div className="flex flex-col gap-2.5 mt-3">
          {AVAILABILITY.map(a => (
            <div key={a.day} className="flex items-center justify-between rounded-xl p-3.5"
              style={{ background: "var(--color-bg)", border: "1px solid color-mix(in srgb, var(--color-border) 45%, transparent)" }}>
              <div>
                <p className="text-sm font-semibold text-[var(--color-fg)]">{a.day}</p>
                <p className="text-xs text-[var(--color-muted)]">{a.hours}</p>
              </div>
              <div className="flex items-center gap-3">
                {a.slots > 0
                  ? <span className="text-xs text-[var(--color-muted)]">{a.slots} open slots</span>
                  : <span className="text-xs" style={{ color: "#f87171" }}>Fully booked</span>
                }
                <Badge variant={a.status === "full" ? "danger" : "success"}>{a.status}</Badge>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
