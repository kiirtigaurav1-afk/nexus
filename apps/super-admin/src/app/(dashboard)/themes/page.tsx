"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, Button, ThemeEditor, useTheme, PageLoader, Badge } from "@nexus/ui";
import { apiFetch } from "@/lib/api";

interface Tenant {
  id: string;
  name: string;
  nicheId: string;
  slug: string;
  isActive: boolean;
}

export default function ThemesPage() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [selected, setSelected] = useState<Tenant | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { theme, switchNiche } = useTheme();

  useEffect(() => {
    apiFetch<{ data: Tenant[] }>("/tenants")
      .then((res) => setTenants(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleSelect = (tenant: Tenant) => {
    setSelected(tenant);
    switchNiche(tenant.nicheId);
  };

  const handleSave = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await apiFetch(`/super-admin/tenants/${selected.id}/theme`, {
        method: "POST",
        body: { themeJson: theme },
      });
    } catch (err: any) {
      console.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold text-[var(--color-fg)]">Theme Control</h1>
        <p className="text-sm text-[var(--color-muted)] mt-0.5">
          Customize colors for any tenant. Changes apply live.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tenant list */}
        <Card className="lg:col-span-1 flex flex-col gap-2">
          <CardHeader>
            <CardTitle>Select Tenant</CardTitle>
          </CardHeader>
          {tenants.map((t) => (
            <button
              key={t.id}
              onClick={() => handleSelect(t)}
              className={[
                "w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-all",
                selected?.id === t.id
                  ? "bg-[var(--color-accent)]/15 text-[var(--color-accent)]"
                  : "text-[var(--color-muted)] hover:bg-white/5 hover:text-[var(--color-fg)]",
              ].join(" ")}
            >
              <span className="flex-1 font-medium">{t.name}</span>
              <Badge variant="default" className="text-[10px]">
                {t.nicheId}
              </Badge>
            </button>
          ))}
          {tenants.length === 0 && (
            <p className="text-sm text-[var(--color-muted)] text-center py-6">
              No tenants yet
            </p>
          )}
        </Card>

        {/* Theme editor */}
        <Card className="lg:col-span-2" noPad>
          <CardHeader className="px-5 pt-5">
            <CardTitle>
              {selected ? `Editing: ${selected.name}` : "Select a tenant to edit"}
            </CardTitle>
            {selected && (
              <Button size="sm" loading={saving} onClick={handleSave}>
                Save Theme
              </Button>
            )}
          </CardHeader>
          {selected ? (
            <ThemeEditor />
          ) : (
            <div className="flex items-center justify-center h-48 text-[var(--color-muted)] text-sm">
              Pick a tenant from the left to start editing
            </div>
          )}
        </Card>
      </div>

      {/* Live preview strip */}
      {selected && (
        <Card>
          <CardHeader>
            <CardTitle>Live Preview</CardTitle>
          </CardHeader>
          <div className="flex flex-wrap gap-3">
            <div className="h-10 w-28 rounded-lg" style={{ background: "var(--color-bg)" }} title="Background" />
            <div className="h-10 w-28 rounded-lg border border-[var(--color-border)]" style={{ background: "var(--color-surface)" }} title="Surface" />
            <div className="h-10 w-28 rounded-lg" style={{ background: "var(--color-brand)" }} title="Brand" />
            <div className="h-10 w-28 rounded-lg" style={{ background: "var(--color-accent)" }} title="Accent" />
            <div className="h-10 w-28 rounded-lg flex items-center justify-center text-xs font-semibold" style={{ background: "var(--color-accent)", color: "var(--color-accent-fg)" }}>
              Button
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}