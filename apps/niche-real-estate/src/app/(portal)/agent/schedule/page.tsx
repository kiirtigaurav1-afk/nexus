"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, Badge, PageLoader, EmptyState } from "@nexus/ui";
import { apiFetch } from "@/lib/api";

interface Lead { id: string; name: string; status: string; budget?: number; createdAt: string }

export default function AgentSchedulePage() {
  const [leads,   setLeads]   = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ data: Lead[] }>("/real-estate/leads").then(r => setLeads(r.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  const touring = leads.filter(l => l.status === "TOURING");
  const upcoming = leads.filter(l => ["CONTACTED","NEW"].includes(l.status));

  if (loading) return <PageLoader />;

  return (
    <div className="flex flex-col gap-6">
      <div><h1 className="text-2xl font-bold text-[var(--color-fg)]">Schedule</h1><p className="text-sm text-[var(--color-muted)] mt-0.5">Showings and upcoming tours</p></div>

      <Card>
        <CardHeader><CardTitle>Active Tours</CardTitle></CardHeader>
        {touring.length === 0 ? (
          <p className="text-sm text-[var(--color-muted)] text-center py-6">No active tours scheduled</p>
        ) : (
          <div className="flex flex-col gap-3 mt-3">
            {touring.map(l => (
              <div key={l.id} className="flex items-center justify-between rounded-xl border border-[var(--color-border)] px-4 py-3">
                <div>
                  <p className="font-medium text-[var(--color-fg)] text-sm">{l.name}</p>
                  <p className="text-xs text-[var(--color-muted)] mt-0.5">{l.budget ? `Budget: $${l.budget.toLocaleString()}` : "No budget specified"}</p>
                </div>
                <Badge variant="info" dot>TOURING</Badge>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card>
        <CardHeader><CardTitle>Upcoming Contacts</CardTitle></CardHeader>
        {upcoming.length === 0 ? (
          <p className="text-sm text-[var(--color-muted)] text-center py-6">No upcoming contacts</p>
        ) : (
          <div className="flex flex-col gap-3 mt-3">
            {upcoming.map(l => (
              <div key={l.id} className="flex items-center justify-between rounded-xl border border-[var(--color-border)] px-4 py-3">
                <div>
                  <p className="font-medium text-[var(--color-fg)] text-sm">{l.name}</p>
                  <p className="text-xs text-[var(--color-muted)] mt-0.5">Added {new Date(l.createdAt).toLocaleDateString()}</p>
                </div>
                <Badge variant={l.status === "NEW" ? "info" : "warning"} dot>{l.status}</Badge>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
