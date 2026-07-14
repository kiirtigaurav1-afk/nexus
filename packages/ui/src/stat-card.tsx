import * as React from "react";
import { Card } from "./card";
import { TrendingUp, TrendingDown } from "lucide-react";

export interface StatCardProps {
  label: string;
  value: string | number;
  delta?: string;
  deltaPositive?: boolean;
  icon?: React.ReactNode;
  className?: string;
  accent?: string;
}

export function StatCard({
  label,
  value,
  delta,
  deltaPositive,
  icon,
  className = "",
  accent,
}: StatCardProps) {
  const color = accent ?? "var(--color-accent)";
  return (
    <Card className={["flex flex-col gap-4", className].join(" ")}>
      <div className="flex items-start justify-between gap-3">
        <p
          className="text-[11px] font-semibold uppercase tracking-widest leading-tight"
          style={{ color: "var(--color-muted)" }}
        >
          {label}
        </p>
        {icon && (
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm"
            style={{
              background: `color-mix(in srgb, ${color} 14%, transparent)`,
              color,
            }}
          >
            {icon}
          </div>
        )}
      </div>

      <div>
        <p
          className="text-2xl font-bold tabular-nums leading-none"
          style={{ color: "var(--color-fg)" }}
        >
          {value}
        </p>

        {delta && (
          <div
            className="mt-2 flex items-center gap-1 text-xs font-medium"
            style={{ color: deltaPositive ? "#34d399" : "#f87171" }}
          >
            {deltaPositive
              ? <TrendingUp  size={12} strokeWidth={2.5} />
              : <TrendingDown size={12} strokeWidth={2.5} />
            }
            {delta}
          </div>
        )}
      </div>
    </Card>
  );
}