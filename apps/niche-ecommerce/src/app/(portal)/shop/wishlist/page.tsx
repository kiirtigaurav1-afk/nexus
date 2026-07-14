"use client";

import { Card } from "@nexus/ui";
import { Heart, ShoppingBag } from "lucide-react";

export default function ShopWishlistPage() {
  return (
    <div className="flex flex-col gap-6">
      <div><h1 className="text-2xl font-bold text-[var(--color-fg)]">Wishlist</h1><p className="text-sm text-[var(--color-muted)] mt-0.5">Products you've saved for later</p></div>
      <Card>
        <div className="flex flex-col items-center py-16 gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl"
            style={{ background: "color-mix(in srgb, var(--color-accent) 10%, transparent)" }}>
            <Heart size={22} style={{ color: "var(--color-accent)" }} />
          </div>
          <div className="text-center">
            <p className="font-semibold text-[var(--color-fg)]">Your wishlist is empty</p>
            <p className="text-sm text-[var(--color-muted)] mt-1 max-w-xs">Save products you love to your wishlist to revisit them later.</p>
          </div>
          <a href="/shop/dashboard" className="mt-2 flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all"
            style={{ background: "var(--color-accent)", color: "var(--color-accent-fg)" }}>
            <ShoppingBag size={15} /> Browse Products
          </a>
        </div>
      </Card>
    </div>
  );
}
