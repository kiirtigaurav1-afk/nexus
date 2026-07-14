import * as React from "react";

export function Spinner({ className = "" }: { className?: string }) {
  return (
    <span
      className={[
        "inline-block h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent text-[var(--color-accent)]",
        className,
      ].join(" ")}
    />
  );
}

export function PageLoader() {
  return (
    <div className="flex h-full min-h-[200px] w-full items-center justify-center">
      <Spinner />
    </div>
  );
}