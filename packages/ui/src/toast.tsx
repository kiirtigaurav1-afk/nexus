"use client";

import * as React from "react";
import { X, CheckCircle2, XCircle, AlertTriangle, Info } from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

export type ToastType = "success" | "error" | "warning" | "info";

export interface ToastItem {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration: number;
}

// ─── Singleton store (no Provider needed) ─────────────────────────────────────

let _toasts: ToastItem[] = [];
let _listeners: Array<(toasts: ToastItem[]) => void> = [];
const _timers = new Map<string, ReturnType<typeof setTimeout>>();

function _notify(next: ToastItem[]) {
  _toasts = next;
  _listeners.forEach((l) => l([..._toasts]));
}

function _add(
  type: ToastType,
  title: string,
  message?: string,
  duration = type === "error" ? 6000 : 4000,
): string {
  const id = `t_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  _notify([..._toasts, { id, type, title, message, duration }]);
  if (duration > 0) {
    _timers.set(id, setTimeout(() => _dismiss(id), duration));
  }
  return id;
}

function _dismiss(id: string) {
  const t = _timers.get(id);
  if (t) { clearTimeout(t); _timers.delete(id); }
  _notify(_toasts.filter((item) => item.id !== id));
}

// ─── Public toast API ─────────────────────────────────────────────────────────

export const toast = {
  success: (title: string, message?: string) => _add("success", title, message),
  error:   (title: string, message?: string) => _add("error",   title, message),
  warning: (title: string, message?: string) => _add("warning", title, message),
  info:    (title: string, message?: string) => _add("info",    title, message),
  dismiss: (id: string) => _dismiss(id),
  clear:   () => { _timers.forEach((t) => clearTimeout(t)); _timers.clear(); _notify([]); },
};

// ─── Styling constants ────────────────────────────────────────────────────────

const ICON: Record<ToastType, React.ReactNode> = {
  success: <CheckCircle2 size={16} />,
  error:   <XCircle size={16} />,
  warning: <AlertTriangle size={16} />,
  info:    <Info size={16} />,
};

const COLOR: Record<ToastType, string> = {
  success: "#22c55e",
  error:   "#ef4444",
  warning: "#f59e0b",
  info:    "#3b82f6",
};

// ─── Single toast card ────────────────────────────────────────────────────────

function ToastCard({ item }: { item: ToastItem }) {
  const [mounted, setMounted] = React.useState(false);
  const color = COLOR[item.type];

  React.useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <div
      role="alert"
      aria-live="assertive"
      style={{
        borderLeft: `3px solid ${color}`,
        background: "var(--color-surface)",
        boxShadow:
          "0 4px 20px rgba(0,0,0,0.10), 0 1px 4px rgba(0,0,0,0.06), 0 0 0 1px var(--color-border)",
        transform: mounted ? "translateX(0) scale(1)" : "translateX(16px) scale(0.97)",
        opacity: mounted ? 1 : 0,
        transition:
          "transform 0.26s cubic-bezier(.22,.68,0,1.15), opacity 0.2s ease",
      }}
      className="relative flex items-start gap-3 rounded-xl px-4 py-3.5 w-full"
    >
      {/* Type icon */}
      <span className="mt-0.5 shrink-0" style={{ color }}>
        {ICON[item.type]}
      </span>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold leading-snug text-[var(--color-fg)]">
          {item.title}
        </p>
        {item.message && (
          <p className="mt-0.5 text-xs leading-relaxed text-[var(--color-muted)]">
            {item.message}
          </p>
        )}
      </div>

      {/* Progress bar */}
      {item.duration > 0 && (
        <div
          className="absolute bottom-0 left-3 right-3 h-[2px] rounded-full origin-left"
          style={{
            background: color,
            opacity: 0.3,
            animation: `shrink ${item.duration}ms linear forwards`,
          }}
        />
      )}

      {/* Dismiss */}
      <button
        onClick={() => _dismiss(item.id)}
        className="shrink-0 -mt-0.5 -mr-1 rounded-md p-1.5 transition-colors"
        style={{ color: "var(--color-muted)" }}
        onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "var(--color-hover)"; }}
        onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = ""; }}
        aria-label="Dismiss"
      >
        <X size={12} />
      </button>

      <style>{`@keyframes shrink { from { transform: scaleX(1); } to { transform: scaleX(0); } }`}</style>
    </div>
  );
}

// ─── Toaster — place once in root layout ─────────────────────────────────────

export function Toaster() {
  const [items, setItems] = React.useState<ToastItem[]>([]);

  React.useEffect(() => {
    _listeners.push(setItems);
    setItems([..._toasts]);
    return () => {
      _listeners = _listeners.filter((l) => l !== setItems);
    };
  }, []);

  if (items.length === 0) return null;

  return (
    <div
      aria-label="Notifications"
      className="fixed top-4 right-4 z-[9999] flex flex-col-reverse gap-2.5 pointer-events-none"
      style={{ width: 360, maxWidth: "calc(100vw - 32px)" }}
    >
      {items.map((item) => (
        <div key={item.id} className="pointer-events-auto">
          <ToastCard item={item} />
        </div>
      ))}
    </div>
  );
}