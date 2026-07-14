"use client";

import * as React from "react";

export interface Tab {
  id: string;
  label: string;
  icon?: React.ReactNode;
  badge?: string | number;
}

export interface TabsProps {
  tabs: Tab[];
  active: string;
  onChange: (id: string) => void;
  className?: string;
  /** "line" = underline accent (default) · "pill" = KinectCredit-style segmented pills */
  variant?: "line" | "pill";
}

export function Tabs({ tabs, active, onChange, className = "", variant = "line" }: TabsProps) {
  if (variant === "pill") {
    return (
      <div
        className={["inline-flex items-center gap-1 rounded-xl p-1", className].join(" ")}
        style={{ background: "color-mix(in srgb, var(--color-fg) 8%, transparent)" }}
      >
        {tabs.map((tab) => {
          const isActive = tab.id === active;
          return (
            <button
              key={tab.id}
              onClick={() => onChange(tab.id)}
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-all whitespace-nowrap"
              style={{
                background: isActive ? "var(--color-surface)" : "transparent",
                boxShadow:  isActive ? "0 1px 3px rgba(0,0,0,0.14), 0 1px 2px rgba(0,0,0,0.08)" : "none",
                color:      isActive ? "var(--color-fg)" : "var(--color-muted)",
              }}
            >
              {tab.icon}
              {tab.label}
              {tab.badge !== undefined && (
                <span
                  className="ml-0.5 rounded-full px-1.5 py-px text-xs font-semibold"
                  style={{
                    background: isActive
                      ? "color-mix(in srgb, var(--color-accent) 15%, transparent)"
                      : "transparent",
                    color: isActive ? "var(--color-accent)" : "var(--color-muted)",
                  }}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  // ── line variant (default) ──
  return (
    <div className={["overflow-x-auto -mx-1", className].join(" ")}>
      <div className="flex gap-1 border-b border-[var(--color-border)] px-1 w-fit min-w-full">
        {tabs.map((tab) => {
          const isActive = tab.id === active;
          return (
            <button
              key={tab.id}
              onClick={() => onChange(tab.id)}
              className={[
                "flex items-center gap-1.5 px-3 py-2 text-sm font-medium transition-all whitespace-nowrap border-b-2 -mb-px",
                isActive
                  ? "border-[var(--color-accent)] text-[var(--color-accent)]"
                  : "border-transparent text-[var(--color-muted)] hover:text-[var(--color-fg)]",
              ].join(" ")}
            >
              {tab.icon}
              {tab.label}
              {tab.badge !== undefined && (
                <span
                  className={[
                    "ml-1 rounded-full px-1.5 py-px text-xs font-semibold",
                    isActive ? "bg-[var(--color-accent)] text-white" : "bg-white/10 text-[var(--color-muted)]",
                  ].join(" ")}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}