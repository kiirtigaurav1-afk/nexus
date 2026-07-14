"use client";

import { EmptyState } from "@nexus/ui";

export default function BuyerSavedPage() {
  return (
    <div className="flex flex-col gap-6">
      <div><h1 className="text-2xl font-bold text-[var(--color-fg)]">Saved Properties</h1><p className="text-sm text-[var(--color-muted)] mt-0.5">Properties you have bookmarked</p></div>
      <EmptyState icon="❤️" title="No saved properties yet" description="Browse listings and save the ones you like." />
    </div>
  );
}
