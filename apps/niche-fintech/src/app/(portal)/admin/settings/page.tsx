"use client";

import { useState } from "react";
import { ThemeEditor, useTheme, type SidebarStyle } from "@nexus/ui";
import { Button, Card, CardHeader, CardTitle } from "@nexus/ui";
import { apiFetch } from "@/lib/api";
import { useAuthStore } from "@nexus/auth";

// ─── Sidebar style presets ────────────────────────────────────────────────────

const SIDEBAR_STYLES: { id: SidebarStyle; label: string; desc: string }[] = [
  { id: "solid",    label: "Solid",    desc: "Classic filled sidebar"       },
  { id: "minimal",  label: "Minimal",  desc: "Surface bg, clean lines"      },
  { id: "floating", label: "Floating", desc: "Floating card with shadow"     },
  { id: "glass",    label: "Glass",    desc: "Semi-transparent + blur"       },
  { id: "outlined", label: "Outlined", desc: "Accent left border on active"  },
];

function SidebarStyleIcon({ styleId, active }: { styleId: SidebarStyle; active: boolean }) {
  const stroke = active ? "var(--color-accent)" : "var(--color-border)";
  const fill   = active ? "color-mix(in srgb, var(--color-accent) 10%, transparent)" : "var(--color-bg)";
  return (
    <svg viewBox="0 0 52 36" className="w-full h-full" fill="none">
      <rect x="0.5" y="0.5" width="51" height="35" rx="3" fill={fill} stroke={stroke} strokeWidth="1" />

      {styleId === "solid" && (
        <rect
          x="0.5" y="0.5" width="14" height="35" rx="3"
          fill={active ? "color-mix(in srgb, var(--color-accent) 25%, var(--color-brand))" : "var(--color-brand)"}
        />
      )}
      {styleId === "minimal" && (
        <>
          <rect x="0.5" y="0.5" width="14" height="35" rx="3" fill="var(--color-surface)" />
          <line x1="14.5" y1="0.5" x2="14.5" y2="35.5" stroke={stroke} strokeWidth="1" />
        </>
      )}
      {styleId === "floating" && (
        <rect
          x="3" y="3" width="10" height="30" rx="3"
          fill="var(--color-surface)"
          stroke={stroke}
          strokeWidth="0.75"
        />
      )}
      {styleId === "glass" && (
        <rect
          x="0.5" y="0.5" width="14" height="35" rx="3"
          fill={active ? "color-mix(in srgb, var(--color-accent) 20%, var(--color-brand))" : "var(--color-brand)"}
          fillOpacity="0.55"
        />
      )}
      {styleId === "outlined" && (
        <>
          <rect x="0.5" y="0.5" width="14" height="35" rx="3" fill="transparent" />
          <line x1="14.5" y1="0.5" x2="14.5" y2="35.5" stroke={stroke} strokeWidth="1" />
          {/* Active item indicator — left accent bar */}
          <rect
            x="0.5" y="12" width="2" height="12" rx="1"
            fill={active ? "var(--color-accent)" : "var(--color-border)"}
          />
        </>
      )}

      {/* Content lines */}
      <rect x="18" y="8"  width="26" height="2.5" rx="1.25" fill={active ? "var(--color-accent)" : "var(--color-muted)"} opacity="0.45" />
      <rect x="18" y="14" width="20" height="2"   rx="1"    fill={active ? "var(--color-accent)" : "var(--color-muted)"} opacity="0.22" />
      <rect x="18" y="20" width="23" height="2"   rx="1"    fill={active ? "var(--color-accent)" : "var(--color-muted)"} opacity="0.22" />
      <rect x="18" y="26" width="17" height="2"   rx="1"    fill={active ? "var(--color-accent)" : "var(--color-muted)"} opacity="0.22" />
    </svg>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AdminSettingsPage() {
  const { theme, setTheme, loadTheme } = useTheme();
  const { tenantId } = useAuthStore();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved]   = useState(false);
  const [error, setError]   = useState<string | null>(null);

  const currentSidebarStyle = (theme.sidebarStyle ?? "solid") as SidebarStyle;

  const handleSaveTheme = async () => {
    if (!tenantId) {
      setError("No tenant associated with your account.");
      return;
    }
    setSaving(true);
    setError(null);
    setSaved(false);

    const themeJson = {
      colorBg:           theme.colorBg,
      colorSurface:      theme.colorSurface,
      colorBorder:       theme.colorBorder,
      colorFg:           theme.colorFg,
      colorMuted:        theme.colorMuted,
      colorBrand:        theme.colorBrand,
      colorSidebarFg:    theme.colorSidebarFg,
      colorSidebarMuted: theme.colorSidebarMuted,
      colorAccent:       theme.colorAccent,
      colorAccentFg:     theme.colorAccentFg,
      layoutMode:        theme.layoutMode,
      fontFamily:        theme.fontFamily,
      sidebarStyle:      theme.sidebarStyle,
    };

    try {
      await apiFetch(`/tenants/${tenantId}/theme`, {
        method: "PATCH",
        body: { themeJson },
      });
      loadTheme(themeJson);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err: any) {
      setError(err.message ?? "Failed to save theme");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-fg)]">Settings</h1>
        <p className="text-sm text-[var(--color-muted)] mt-0.5">
          Customize your portal appearance — changes apply live and persist across refreshes.
        </p>
      </div>

      {/* ── Sidebar style picker ── */}
      <Card noPad>
        <CardHeader className="px-5 pt-5 pb-4 border-b border-[var(--color-border)]">
          <CardTitle>Sidebar Style</CardTitle>
          <p className="text-xs text-[var(--color-muted)] mt-0.5">
            Choose a visual style for the navigation sidebar.
          </p>
        </CardHeader>
        <div className="p-5 grid grid-cols-2 sm:grid-cols-5 gap-3">
          {SIDEBAR_STYLES.map((opt) => {
            const isActive = currentSidebarStyle === opt.id;
            return (
              <button
                key={opt.id}
                onClick={() => setTheme({ sidebarStyle: opt.id })}
                className={[
                  "flex flex-col items-center gap-2.5 rounded-xl border-2 p-3 transition-all text-left",
                  isActive
                    ? "border-[var(--color-accent)] bg-[color-mix(in_srgb,var(--color-accent)_8%,transparent)]"
                    : "border-[var(--color-border)] hover:border-[var(--color-accent)]/50 bg-[var(--color-surface)]",
                ].join(" ")}
              >
                <div className="w-full aspect-[52/36]">
                  <SidebarStyleIcon styleId={opt.id} active={isActive} />
                </div>
                <div className="w-full">
                  <p className={`text-xs font-semibold ${isActive ? "text-[var(--color-accent)]" : "text-[var(--color-fg)]"}`}>
                    {opt.label}
                  </p>
                  <p className="text-[10px] text-[var(--color-muted)] mt-0.5 leading-tight">{opt.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </Card>

      {/* ── Theme editor ── */}
      <Card noPad>
        <CardHeader className="px-5 pt-5 pb-4 border-b border-[var(--color-border)]">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <CardTitle>Portal Theme</CardTitle>
              <p className="text-xs text-[var(--color-muted)] mt-0.5">
                Pick any color — changes apply instantly. Hit Save to sync across all devices.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {saved  && <span className="text-xs text-[var(--color-accent)] font-medium">✓ Saved</span>}
              {error  && <span className="text-xs text-red-500 font-medium">{error}</span>}
              <Button size="sm" loading={saving} onClick={handleSaveTheme}>Save to cloud</Button>
            </div>
          </div>
        </CardHeader>
        <ThemeEditor />
      </Card>

      {/* ── Live preview ── */}
      <Card>
        <CardHeader>
          <CardTitle>Live Preview</CardTitle>
          <p className="text-xs text-[var(--color-muted)] mt-0.5">How your palette looks across key UI elements</p>
        </CardHeader>
        <div className="flex flex-col gap-4 mt-2">
          <div className="flex gap-2 flex-wrap">
            {[
              { label: "Background", color: "var(--color-bg)"      },
              { label: "Surface",    color: "var(--color-surface)"  },
              { label: "Sidebar",    color: "var(--color-brand)"    },
              { label: "Accent",     color: "var(--color-accent)"   },
              { label: "Border",     color: "var(--color-border)"   },
              { label: "Text",       color: "var(--color-fg)"       },
              { label: "Muted",      color: "var(--color-muted)"    },
            ].map((s) => (
              <div key={s.label} className="flex flex-col items-center gap-1.5">
                <div
                  className="h-10 w-10 rounded-lg border border-[var(--color-border)] shadow-sm"
                  style={{ backgroundColor: s.color }}
                />
                <span className="text-[10px] text-[var(--color-muted)]">{s.label}</span>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <button
              className="rounded-lg px-4 py-2 text-sm font-semibold"
              style={{ background: "var(--color-accent)", color: "var(--color-accent-fg)" }}
            >
              Primary Button
            </button>
            <button className="rounded-lg px-4 py-2 text-sm font-medium border border-[var(--color-border)] text-[var(--color-fg)] hover:bg-[var(--color-hover)] transition-colors">
              Secondary Button
            </button>
            <span
              className="rounded-full px-3 py-1 text-xs font-semibold"
              style={{ background: "color-mix(in srgb, var(--color-accent) 15%, transparent)", color: "var(--color-accent)" }}
            >
              Badge
            </span>
          </div>
          <div
            className="rounded-xl border p-4"
            style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}
          >
            <p className="text-sm font-semibold text-[var(--color-fg)]">Sample Card</p>
            <p className="text-xs text-[var(--color-muted)] mt-1">This card uses your Surface and Border colors.</p>
          </div>
        </div>
      </Card>
    </div>
  );
}