"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { MoreHorizontal } from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ActionItem {
  label: string;
  icon?: React.ReactNode;
  onClick: () => void;
  variant?: "default" | "danger";
  disabled?: boolean;
}

export type ActionEntry = ActionItem | "---";

export interface ActionMenuProps {
  items: ActionEntry[];
  /** "right" = right edge of menu aligns with right edge of trigger (default, suits last-column use) */
  align?: "left" | "right";
  /** Trigger button size */
  size?: "sm" | "md";
}

// ─── Menu animation ───────────────────────────────────────────────────────────

const MENU_STYLE = `
@keyframes _nexus_menu_in {
  from { opacity: 0; transform: scale(0.94) translateY(-6px); }
  to   { opacity: 1; transform: scale(1)    translateY(0);    }
}
`;

// ─── ActionMenu ───────────────────────────────────────────────────────────────

export function ActionMenu({ items, align = "right", size = "sm" }: ActionMenuProps) {
  const [open, setOpen]   = React.useState(false);
  const [pos,  setPos]    = React.useState({ top: 0, left: 0, openUp: false });
  const [mounted, setMounted] = React.useState(false);

  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const menuRef    = React.useRef<HTMLDivElement>(null);

  const MENU_W = 200;
  const btnSz  = size === "sm" ? 28 : 32;

  React.useEffect(() => { setMounted(true); }, []);

  const openMenu = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (open) { setOpen(false); return; }

    const rect = triggerRef.current!.getBoundingClientRect();
    const realItems = items.filter((i) => i !== "---");
    const estH = realItems.length * 38 + (items.length - realItems.length) * 9 + 16;
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp = spaceBelow < estH + 12 && rect.top > estH + 12;

    const top  = openUp ? rect.top - estH - 6 : rect.bottom + 6;
    const left = align === "right"
      ? Math.max(8, rect.right - MENU_W)
      : Math.min(rect.left, window.innerWidth - MENU_W - 8);

    setPos({ top, left, openUp });
    setOpen(true);
  };

  // Close on outside click / scroll / escape
  React.useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (
        !triggerRef.current?.contains(e.target as Node) &&
        !menuRef.current?.contains(e.target as Node)
      ) setOpen(false);
    };
    const onKey   = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    const onScroll = () => setOpen(false);

    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown",   onKey);
    window.addEventListener("scroll",      onScroll, true);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown",   onKey);
      window.removeEventListener("scroll",      onScroll, true);
    };
  }, [open]);

  const btn = size === "sm" ? 28 : 32;

  return (
    <>
      {/* Trigger */}
      <button
        ref={triggerRef}
        onClick={openMenu}
        onKeyDown={(e) => e.key === "Enter" && openMenu(e as any)}
        className="inline-flex items-center justify-center rounded-lg transition-all select-none"
        style={{
          width:  btn,
          height: btn,
          border: open
            ? "1px solid color-mix(in srgb, var(--color-accent) 50%, var(--color-border))"
            : "1px solid transparent",
          background: open
            ? "color-mix(in srgb, var(--color-accent) 10%, transparent)"
            : "transparent",
          color: open ? "var(--color-accent)" : "var(--color-muted)",
          flexShrink: 0,
        }}
        onMouseEnter={(e) => {
          if (!open) {
            const el = e.currentTarget as HTMLElement;
            el.style.background   = "var(--color-hover)";
            el.style.borderColor  = "var(--color-border)";
            el.style.color        = "var(--color-fg)";
          }
        }}
        onMouseLeave={(e) => {
          if (!open) {
            const el = e.currentTarget as HTMLElement;
            el.style.background  = "transparent";
            el.style.borderColor = "transparent";
            el.style.color       = "var(--color-muted)";
          }
        }}
        aria-label="Actions"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <MoreHorizontal size={size === "sm" ? 15 : 17} strokeWidth={2} />
      </button>

      {/* Dropdown portal */}
      {mounted && open && createPortal(
        <>
          <style>{MENU_STYLE}</style>
          <div
            ref={menuRef}
            role="menu"
            onClick={(e) => e.stopPropagation()}
            style={{
              position:     "fixed",
              top:          pos.top,
              left:         pos.left,
              zIndex:       9900,
              width:        MENU_W,
              padding:      "6px",
              borderRadius: "10px",
              border:       "1px solid var(--color-border)",
              background:   "var(--color-surface)",
              boxShadow:    "0 8px 24px rgba(0,0,0,0.14), 0 2px 6px rgba(0,0,0,0.08), 0 0 0 0.5px color-mix(in srgb, var(--color-border) 80%, transparent)",
              animation:    "_nexus_menu_in 0.13s cubic-bezier(0.16, 1, 0.3, 1) forwards",
              transformOrigin: pos.openUp ? "bottom center" : "top center",
            }}
          >
            {items.map((entry, i) => {
              if (entry === "---") {
                return (
                  <div
                    key={`sep-${i}`}
                    style={{
                      height:  "1px",
                      margin:  "5px 0",
                      background: "var(--color-border)",
                      opacity: 0.7,
                    }}
                  />
                );
              }

              const isDanger   = entry.variant === "danger";
              const isDisabled = !!entry.disabled;

              return (
                <button
                  key={entry.label}
                  role="menuitem"
                  disabled={isDisabled}
                  onClick={() => {
                    if (isDisabled) return;
                    setOpen(false);
                    entry.onClick();
                  }}
                  className="w-full flex items-center gap-2.5 rounded-lg text-[13px] font-medium transition-colors select-none disabled:pointer-events-none disabled:opacity-40"
                  style={{
                    height:     36,
                    padding:    "0 10px",
                    textAlign:  "left",
                    background: "transparent",
                    color:      isDanger ? "#ef4444" : "var(--color-fg)",
                    cursor:     isDisabled ? "not-allowed" : "pointer",
                    border:     "none",
                  }}
                  onMouseEnter={(e) => {
                    const el = e.currentTarget as HTMLElement;
                    el.style.background = isDanger
                      ? "rgba(239,68,68,0.09)"
                      : "var(--color-hover)";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.background = "transparent";
                  }}
                >
                  {entry.icon && (
                    <span
                      className="shrink-0 flex items-center justify-center"
                      style={{
                        width: 16,
                        color: isDanger ? "#ef4444" : "var(--color-muted)",
                      }}
                    >
                      {entry.icon}
                    </span>
                  )}
                  {entry.label}
                </button>
              );
            })}
          </div>
        </>,
        document.body,
      )}
    </>
  );
}