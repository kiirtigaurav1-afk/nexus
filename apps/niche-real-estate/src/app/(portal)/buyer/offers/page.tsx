"use client";

import { EmptyState } from "@nexus/ui";

export default function BuyerOffersPage() {
  return (
    <div className="flex flex-col gap-6">
      <div><h1 className="text-2xl font-bold text-[var(--color-fg)]">My Offers</h1><p className="text-sm text-[var(--color-muted)] mt-0.5">Track the status of your submitted offers</p></div>
      <EmptyState icon="📄" title="No offers yet" description="When you submit an offer on a property, it will appear here." />
    </div>
  );
}
