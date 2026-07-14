import * as React from "react";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  noPad?: boolean;
}

export function Card({ noPad = false, className = "", style, children, ...rest }: CardProps) {
  return (
    <div
      className={[
        "rounded-xl bg-[var(--color-surface)]",
        !noPad && "p-5",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={{
        border:    "1px solid color-mix(in srgb, var(--color-border) 55%, transparent)",
        boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
        ...style,
      }}
      {...rest}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  className = "",
  children,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={["flex items-center justify-between gap-3 mb-3", className].join(" ")}
      {...rest}
    >
      {children}
    </div>
  );
}

export function CardTitle({
  className = "",
  children,
  ...rest
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={["text-sm font-semibold text-[var(--color-fg)]", className].join(" ")}
      {...rest}
    >
      {children}
    </h3>
  );
}

export function CardSection({
  className = "",
  children,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={["pt-4 mt-4", className].join(" ")}
      style={{ borderTop: "1px solid color-mix(in srgb, var(--color-border) 55%, transparent)" }}
      {...rest}
    >
      {children}
    </div>
  );
}