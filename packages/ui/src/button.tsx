"use client";

import * as React from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "outline";
type Size = "sm" | "md" | "lg";

const VARIANT: Record<Variant, string> = {
  primary:   "bg-[var(--color-accent)] text-[var(--color-accent-fg)] hover:opacity-90 disabled:opacity-50",
  secondary: "bg-[var(--color-brand)] text-[var(--color-sidebar-fg)] hover:opacity-90 disabled:opacity-50",
  ghost:     "bg-transparent hover:bg-[var(--color-hover)] text-[var(--color-fg)] disabled:opacity-40",
  danger:    "bg-red-600 text-white hover:bg-red-700 disabled:opacity-50",
  outline:   "border border-[color-mix(in_srgb,var(--color-border)_65%,transparent)] text-[var(--color-fg)] hover:bg-[var(--color-hover)] disabled:opacity-40",
};

const SIZE: Record<Size, string> = {
  sm: "h-7 px-3 text-xs rounded-lg gap-1.5",
  md: "h-9 px-4 text-sm rounded-lg gap-2",
  lg: "h-11 px-5 text-base rounded-xl gap-2",
};

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      loading = false,
      icon,
      children,
      className = "",
      disabled,
      ...rest
    },
    ref
  ) => (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={[
        "inline-flex items-center justify-center font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--color-bg)] cursor-pointer",
        VARIANT[variant],
        SIZE[size],
        className,
      ].join(" ")}
      {...rest}
    >
      {loading ? (
        <span className="h-[14px] w-[14px] animate-spin rounded-full border-[1.5px] border-current border-t-transparent" />
      ) : (
        icon && <span className="shrink-0">{icon}</span>
      )}
      {children}
    </button>
  )
);

Button.displayName = "Button";