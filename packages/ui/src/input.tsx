"use client";

import * as React from "react";

const BORDER     = "1px solid color-mix(in srgb, var(--color-border) 60%, transparent)";
const BORDER_ERR = "1px solid rgba(239,68,68,0.6)";
const FOCUS_RING = "0 0 0 2px color-mix(in srgb, var(--color-accent) 14%, transparent)";
const FOCUS_ERR  = "0 0 0 2px rgba(239,68,68,0.14)";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      hint,
      leftIcon,
      rightIcon,
      className = "",
      id,
      onFocus,
      onBlur,
      ...rest
    },
    ref
  ) => {
    const uid = id ?? React.useId();
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={uid}
            className="text-xs font-semibold uppercase tracking-wide text-[var(--color-muted)]"
          >
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {leftIcon && (
            <span className="pointer-events-none absolute left-3 text-[var(--color-muted)]">
              {leftIcon}
            </span>
          )}
          <input
            ref={ref}
            id={uid}
            className={[
              "h-[38px] w-full rounded-lg text-sm text-[var(--color-fg)] placeholder:text-[var(--color-muted)] outline-none transition-all",
              leftIcon ? "pl-9" : "pl-3",
              rightIcon ? "pr-9" : "pr-3",
              className,
            ].join(" ")}
            style={{
              background: "var(--color-bg)",
              border:     error ? BORDER_ERR : BORDER,
            }}
            onFocus={(e) => {
              e.currentTarget.style.border     = error ? BORDER_ERR : "1px solid var(--color-accent)";
              e.currentTarget.style.boxShadow  = error ? FOCUS_ERR : FOCUS_RING;
              onFocus?.(e);
            }}
            onBlur={(e) => {
              e.currentTarget.style.border     = error ? BORDER_ERR : BORDER;
              e.currentTarget.style.boxShadow  = "";
              onBlur?.(e);
            }}
            {...rest}
          />
          {rightIcon && (
            <span className="absolute right-3 text-[var(--color-muted)]">
              {rightIcon}
            </span>
          )}
        </div>
        {error && <p className="text-[11px] text-red-400">{error}</p>}
        {hint && !error && (
          <p className="text-[11px] text-[var(--color-muted)]">{hint}</p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

// ─── Textarea ─────────────────────────────────────────────────────────────────

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, hint, className = "", id, onFocus, onBlur, ...rest }, ref) => {
    const uid = id ?? React.useId();
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={uid}
            className="text-xs font-semibold uppercase tracking-wide text-[var(--color-muted)]"
          >
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={uid}
          className={[
            "w-full rounded-lg px-3 py-2.5 text-sm text-[var(--color-fg)] placeholder:text-[var(--color-muted)] outline-none transition-all resize-none",
            className,
          ].join(" ")}
          style={{
            background: "var(--color-bg)",
            border:     error ? BORDER_ERR : BORDER,
          }}
          onFocus={(e) => {
            e.currentTarget.style.border    = error ? BORDER_ERR : "1px solid var(--color-accent)";
            e.currentTarget.style.boxShadow = error ? FOCUS_ERR  : FOCUS_RING;
            onFocus?.(e);
          }}
          onBlur={(e) => {
            e.currentTarget.style.border    = error ? BORDER_ERR : BORDER;
            e.currentTarget.style.boxShadow = "";
            onBlur?.(e);
          }}
          {...rest}
        />
        {error && <p className="text-[11px] text-red-400">{error}</p>}
        {hint && !error && (
          <p className="text-[11px] text-[var(--color-muted)]">{hint}</p>
        )}
      </div>
    );
  }
);

Textarea.displayName = "Textarea";

// ─── Select ───────────────────────────────────────────────────────────────────

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
  options: { value: string; label: string }[];
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, hint, options, className = "", id, onFocus, onBlur, ...rest }, ref) => {
    const uid = id ?? React.useId();
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={uid}
            className="text-xs font-semibold uppercase tracking-wide text-[var(--color-muted)]"
          >
            {label}
          </label>
        )}
        <select
          ref={ref}
          id={uid}
          className={[
            "h-[38px] w-full rounded-lg px-3 text-sm text-[var(--color-fg)] outline-none transition-all appearance-none",
            className,
          ].join(" ")}
          style={{
            background: "var(--color-bg)",
            border:     error ? BORDER_ERR : BORDER,
          }}
          onFocus={(e) => {
            e.currentTarget.style.border    = error ? BORDER_ERR : "1px solid var(--color-accent)";
            e.currentTarget.style.boxShadow = error ? FOCUS_ERR  : FOCUS_RING;
            onFocus?.(e);
          }}
          onBlur={(e) => {
            e.currentTarget.style.border    = error ? BORDER_ERR : BORDER;
            e.currentTarget.style.boxShadow = "";
            onBlur?.(e);
          }}
          {...rest}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        {error && <p className="text-[11px] text-red-400">{error}</p>}
        {hint && !error && (
          <p className="text-[11px] text-[var(--color-muted)]">{hint}</p>
        )}
      </div>
    );
  }
);

Select.displayName = "Select";