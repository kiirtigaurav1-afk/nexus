"use client";

import * as React from "react";
import { X } from "lucide-react";

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl" | "full";
  footer?: React.ReactNode;
  className?: string;
}

const SIZE: Record<string, string> = {
  sm:   "max-w-sm",
  md:   "max-w-md",
  lg:   "max-w-lg",
  xl:   "max-w-2xl",
  full: "max-w-5xl",
};

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  size = "md",
  footer,
  className = "",
}: ModalProps) {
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

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? "modal-title" : undefined}
        className={[
          "relative z-10 w-full rounded-2xl border flex flex-col shadow-2xl",
          "animate-[modal-in_0.2s_cubic-bezier(.22,.68,0,1.15)_both]",
          SIZE[size],
          className,
        ].join(" ")}
        style={{
          background:   "var(--color-surface)",
          borderColor:  "color-mix(in srgb, var(--color-border) 55%, transparent)",
          maxHeight:    "90vh",
        }}
      >
        {/* Header */}
        {(title || description) && (
          <div
            className="flex items-start justify-between gap-4 border-b px-5 py-4 shrink-0"
            style={{ borderColor: "color-mix(in srgb, var(--color-border) 55%, transparent)" }}
          >
            <div>
              {title && (
                <h2 id="modal-title" className="text-sm font-semibold" style={{ color: "var(--color-fg)" }}>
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
            className="shrink-0 border-t px-5 py-4 flex items-center justify-end gap-3"
            style={{ borderColor: "color-mix(in srgb, var(--color-border) 55%, transparent)" }}
          >
            {footer}
          </div>
        )}
      </div>

      <style>{`
        @keyframes modal-in {
          from { opacity: 0; transform: scale(0.96) translateY(6px); }
          to   { opacity: 1; transform: scale(1)    translateY(0); }
        }
      `}</style>
    </div>
  );
}