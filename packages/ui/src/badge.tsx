import * as React from "react";

type BadgeVariant =
  | "default"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "outline";

// Border opacity dropped from /30 → /18 so they're visible but not harsh in dark themes.
const BADGE_VARIANT: Record<BadgeVariant, string> = {
  default: "bg-[color-mix(in_srgb,var(--color-border)_35%,transparent)] text-[var(--color-muted)]",
  success: "bg-green-500/10 text-green-400 border border-green-500/18",
  warning: "bg-amber-500/10 text-amber-400 border border-amber-500/18",
  danger:  "bg-red-500/10  text-red-400   border border-red-500/18",
  info:    "bg-blue-500/10 text-blue-400  border border-blue-500/18",
  outline: "bg-transparent text-[var(--color-muted)] border border-[color-mix(in_srgb,var(--color-border)_65%,transparent)]",
};

const DOT_COLOR: Record<BadgeVariant, string> = {
  default: "bg-[var(--color-muted)]",
  success: "bg-green-400",
  warning: "bg-amber-400",
  danger:  "bg-red-400",
  info:    "bg-blue-400",
  outline: "bg-[var(--color-muted)]",
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  dot?: boolean;
}

export function Badge({
  variant = "default",
  dot = false,
  children,
  className = "",
  ...rest
}: BadgeProps) {
  return (
    <span
      className={[
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        BADGE_VARIANT[variant],
        className,
      ].join(" ")}
      {...rest}
    >
      {dot && (
        <span className={["h-1.5 w-1.5 rounded-full shrink-0", DOT_COLOR[variant]].join(" ")} />
      )}
      {children}
    </span>
  );
}