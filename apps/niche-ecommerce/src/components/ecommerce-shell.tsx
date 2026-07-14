"use client";

import { usePathname, useRouter } from "next/navigation";
import { PortalShell } from "@nexus/ui";
import { useAuthStore } from "@nexus/auth";
import type { NavGroup } from "@nexus/ui";
import {
  LayoutDashboard, ShoppingCart, Package, Users, Settings,
  Store, TrendingUp, Warehouse, Heart, DollarSign, ShoppingBag,
} from "lucide-react";

const SZ = 17;

const ADMIN_NAV: NavGroup[] = [
  {
    items: [
      { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard size={SZ} />, href: "/admin/dashboard" },
      { id: "orders",    label: "Orders",    icon: <ShoppingCart    size={SZ} />, href: "/admin/orders"    },
      { id: "products",  label: "Products",  icon: <Package         size={SZ} />, href: "/admin/products"  },
      { id: "vendors",   label: "Vendors",   icon: <Store           size={SZ} />, href: "/admin/vendors"   },
    ],
  },
  {
    label: "Management",
    items: [
      { id: "users",    label: "Users",    icon: <Users    size={SZ} />, href: "/admin/users"    },
      { id: "settings", label: "Settings", icon: <Settings size={SZ} />, href: "/admin/settings" },
    ],
  },
];

const VENDOR_NAV: NavGroup[] = [
  {
    items: [
      { id: "dashboard", label: "Dashboard",    icon: <LayoutDashboard size={SZ} />, href: "/vendor/dashboard" },
      { id: "products",  label: "My Products",  icon: <Package         size={SZ} />, href: "/vendor/products"  },
      { id: "orders",    label: "Orders",       icon: <ShoppingCart    size={SZ} />, href: "/vendor/orders"    },
      { id: "payouts",   label: "Payouts",      icon: <DollarSign      size={SZ} />, href: "/vendor/payouts"   },
    ],
  },
  {
    label: "Account",
    items: [
      { id: "settings", label: "Settings", icon: <Settings size={SZ} />, href: "/vendor/settings" },
    ],
  },
];

const MANAGER_NAV: NavGroup[] = [
  {
    items: [
      { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard size={SZ} />, href: "/manager/dashboard" },
      { id: "products",  label: "Products",  icon: <Package         size={SZ} />, href: "/manager/products"  },
      { id: "orders",    label: "Orders",    icon: <ShoppingCart    size={SZ} />, href: "/manager/orders"    },
      { id: "inventory", label: "Inventory", icon: <Warehouse       size={SZ} />, href: "/manager/inventory" },
    ],
  },
  {
    label: "Account",
    items: [
      { id: "settings", label: "Settings", icon: <Settings size={SZ} />, href: "/manager/settings" },
    ],
  },
];

const SHOP_NAV: NavGroup[] = [
  {
    items: [
      { id: "dashboard", label: "Dashboard",  icon: <LayoutDashboard size={SZ} />, href: "/shop/dashboard" },
      { id: "orders",    label: "My Orders",  icon: <ShoppingBag     size={SZ} />, href: "/shop/orders"    },
      { id: "wishlist",  label: "Wishlist",   icon: <Heart           size={SZ} />, href: "/shop/wishlist"  },
    ],
  },
  {
    label: "Account",
    items: [
      { id: "settings", label: "Settings", icon: <Settings size={SZ} />, href: "/shop/settings" },
    ],
  },
];

const LOGO = (
  <div
    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-black text-sm"
    style={{ background: "var(--color-accent)", color: "var(--color-accent-fg)" }}
  >
    <ShoppingBag size={14} />
  </div>
);

export function EcommerceShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router   = useRouter();
  const { firstName, lastName, email, role, clearSession } = useAuthStore();

  const isAdmin   = role === "ADMIN" || role === "SUPER_ADMIN";
  const isVendor  = role === "MANAGER";
  const isManager = role === "STAFF";
  const base = isAdmin ? "/admin" : isVendor ? "/vendor" : isManager ? "/manager" : "/shop";

  const nav = isAdmin ? ADMIN_NAV : isVendor ? VENDOR_NAV : isManager ? MANAGER_NAV : SHOP_NAV;

  return (
    <PortalShell
      navGroups={nav}
      logo={LOGO}
      brandName="E-Commerce Hub"
      user={{
        name:  `${firstName ?? ""} ${lastName ?? ""}`.trim() || "User",
        email: email ?? "",
      }}
      activeHref={pathname}
      onLogout={() => { clearSession(); router.push("/login"); }}
      profileHref={`${base}/profile`}
      changePasswordHref={`${base}/change-password`}
    >
      {children}
    </PortalShell>
  );
}
