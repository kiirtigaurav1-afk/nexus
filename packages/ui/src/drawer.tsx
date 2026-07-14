"use client";

import * as React from "react";
import { X } from "lucide-react";

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children: React.ReactNode;
  side?: "right" | "left";
  width?: string;
  footer?: React.ReactNode;
}

export function Drawer({
  open,
  onClose,
  title,
  description,
  children,
  side = "right",
  width = "w-full sm:w-[440px]",
  footer,
}: DrawerProps) {
  // Keyboard dismiss
  React.useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open, onClose]);

  // Body scroll lock
  React.useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [open]);

  return (
    <div
      className={[
        "fixed inset-0 z-50 transition-all duration-300",
        open ? "pointer-events-auto" : "pointer-events-none",
      ].join(" ")}
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className={[
          "absolute inset-0 bg-black/50 backdrop-blur-[2px] transition-opacity duration-300",
          open ? "opacity-100" : "opacity-0",
        ].join(" ")}
        aria-hidden="true"
      />

      {/* Panel */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? "drawer-title" : undefined}
        className={[
          "absolute top-0 bottom-0 flex flex-col shadow-2xl transition-transform duration-300 ease-[cubic-bezier(.22,.68,0,1.05)]",
          side === "right" ? "right-0 border-l" : "left-0 border-r",
          width,
          side === "right"
            ? open ? "translate-x-0" : "translate-x-full"
            : open ? "translate-x-0" : "-translate-x-full",
        ].join(" ")}
        style={{
          background:  "var(--color-surface)",
          borderColor: "var(--color-border)",
        }}
      >
        {/* Header */}
        {(title || description) && (
          <div
            className="flex items-start justify-between gap-4 border-b px-5 py-4 shrink-0"
            style={{ borderColor: "var(--color-border)" }}
          >
            <div>
              {title && (
                <h2
                  id="drawer-title"
                  className="text-sm font-semibold"
                  style={{ color: "var(--color-fg)" }}
                >
                  {title}
                </h2>
              )}
              {description && (
                <p className="mt-0.5 text-xs" style={{ color: "var(--color-muted)" }}>
                  {description}
                </p>
              )}
            </div>
            <button
              onClick={onClose}
              className="shrink-0 rounded-lg p-1.5 transition-colors"
              style={{ color: "var(--color-muted)" }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.background = "var(--color-hover)";
                (e.currentTarget as HTMLElement).style.color = "var(--color-fg)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.background = "";
                (e.currentTarget as HTMLElement).style.color = "var(--color-muted)";
              }}
              aria-label="Close"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">{children}</div>

        {/* Footer */}
        {footer && (
          <div
            className="shrink-0 border-t px-5 py-4"
            style={{ borderColor: "var(--color-border)" }}
          >
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}