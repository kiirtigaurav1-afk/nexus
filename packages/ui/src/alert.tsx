import * as React from "react";

type AlertVariant = "info" | "success" | "warning" | "danger";

const VARIANTS: Record<AlertVariant, string> = {
  info: "bg-blue-500/10 border-blue-500/30 text-blue-300",
  success: "bg-green-500/10 border-green-500/30 text-green-300",
  warning: "bg-amber-500/10 border-amber-500/30 text-amber-300",
  danger: "bg-red-500/10 border-red-500/30 text-red-300",
};

export interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  children: React.ReactNode;
  className?: string;
  onClose?: () => void;
}

export function Alert({
  variant = "info",
  title,
  children,
  className = "",
  onClose,
}: AlertProps) {
  return (
    <div
      className={[
        "flex gap-3 rounded-xl border px-4 py-3 text-sm",
        VARIANTS[variant],
        className,
      ].join(" ")}
    >
      <div className="flex-1">
        {title && <p className="font-semibold mb-0.5">{title}</p>}
        <p className="opacity-90">{children}</p>
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className="shrink-0 opacity-60 hover:opacity-100 transition-opacity"
        >
          ✕
        </button>
      )}
    </div>
  );
}