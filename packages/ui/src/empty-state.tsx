import * as React from "react";

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className = "",
}: EmptyStateProps) {
  return (
    <div
      className={[
        "flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[var(--color-border)] p-10 text-center",
        className,
      ].join(" ")}
    >
      {icon && (
        <span className="text-3xl text-[var(--color-muted)]">{icon}</span>
      )}
      <p className="text-sm font-semibold text-[var(--color-fg)]">{title}</p>
      {description && (
        <p className="text-xs text-[var(--color-muted)] max-w-xs">{description}</p>
      )}
      {action}
    </div>
  );
}