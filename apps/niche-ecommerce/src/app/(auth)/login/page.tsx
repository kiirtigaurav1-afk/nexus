"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { Alert } from "@nexus/ui";
import { apiFetch } from "@/lib/api";
import { useAuthStore } from "@nexus/auth";
import type { AuthResponse } from "@nexus/types";
import {
  ShoppingBag, Package, ShoppingCart, TrendingUp, Store,
  BarChart3, ArrowRight, Eye, EyeOff, Database, CheckCircle2, ChevronRight, ShieldCheck,
} from "lucide-react";

const ROLE_HOME: Record<string, string> = {
  ADMIN:   "/admin/dashboard",
  MANAGER: "/vendor/dashboard",
  STAFF:   "/manager/dashboard",
  CLIENT:  "/shop/dashboard",
};

const DEMO_ACCOUNTS = [
  {
    label: "Admin",
    sub:   "Full platform access — products, orders, vendors & users",
    email: "demo.admin@demo-ecommerce.com",
    role:  "ADMIN",
    color: "#7c3aed",
    perms: ["All orders", "All products", "Vendor management"],
  },
  {
    label: "Vendor",
    sub:   "Manage my product catalog, orders, and payouts",
    email: "demo.vendor@demo-ecommerce.com",
    role:  "MANAGER",
    color: "#0ea5e9",
    perms: ["My products", "My orders", "Payout history"],
  },
  {
    label: "Store Manager",
    sub:   "Oversee inventory, approve products, manage orders",
    email: "demo.manager@demo-ecommerce.com",
    role:  "STAFF",
    color: "#f59e0b",
    perms: ["Product approvals", "Order management", "Inventory view"],
  },
  {
    label: "Customer",
    sub:   "Browse products, place orders, track deliveries",
    email: "demo.customer@demo-ecommerce.com",
    role:  "CLIENT",
    color: "#34d399",
    perms: ["My orders", "Wishlist", "Order tracking"],
  },
];

const FEATURES = [
  { icon: Package,      color: "#7c3aed", title: "Product Catalog",     desc: "Multi-vendor product listings with approval workflows." },
  { icon: ShoppingCart, color: "#0ea5e9", title: "Order Management",    desc: "Real-time order tracking from pending to delivered." },
  { icon: Store,        color: "#f59e0b", title: "Vendor Portals",      desc: "Dedicated dashboards for each vendor with payout tracking." },
  { icon: BarChart3,    color: "#34d399", title: "Analytics Dashboard", desc: "Revenue metrics, order trends, and inventory insights." },
];

const STATS = [
  { value: "8K+",  label: "Products listed"  },
  { value: "$2.1M", label: "Monthly GMV"     },
  { value: "99.2%", label: "Order fulfilment" },
];

interface LoginForm { email: string; password: string }

function Spinner({ color = "currentColor", size = 14 }: { color?: string; size?: number }) {
  return (
    <span className="rounded-full border-2 border-t-transparent animate-spin shrink-0 inline-block"
      style={{ width: size, height: size, borderColor: `${color} ${color} ${color} transparent` }} />
  );
}

export default function LoginPage() {
  const router     = useRouter();
  const setSession = useAuthStore((s) => s.setSession);

  const [error,       setError]       = useState<string | null>(null);
  const [demoLoading, setDemoLoading] = useState<string | null>(null);
  const [seeding,     setSeeding]     = useState(false);
  const [seeded,      setSeeded]      = useState(false);
  const [showPw,      setShowPw]      = useState(false);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginForm>();

  const doLogin = async (email: string, password: string) => {
    const { data } = await apiFetch<{ data: AuthResponse }>("/auth/login", {
      method: "POST", body: { email, password },
    });
    setSession({
      userId: data.user.id, email: data.user.email, firstName: data.user.firstName,
      lastName: data.user.lastName, role: data.user.role, tenantId: data.user.tenantId,
      nicheId: data.user.nicheId, accessToken: data.accessToken, refreshToken: data.refreshToken,
    });
    router.push(ROLE_HOME[data.user.role] ?? "/shop/dashboard");
  };

  const onSubmit = async (d: LoginForm) => {
    setError(null);
    try { await doLogin(d.email, d.password); }
    catch (err: any) { setError(err.message ?? "Login failed"); }
  };

  const handleDemo = async (email: string) => {
    setError(null); setDemoLoading(email);
    try {
      await apiFetch("/seed/demo", { method: "POST", body: { nicheId: "ecommerce" } });
      await doLogin(email, "Demo@1234");
    } catch (err: any) { setError(err.message ?? "Demo login failed"); }
    finally { setDemoLoading(null); }
  };

  const handleSeedAll = async () => {
    setError(null); setSeeding(true); setSeeded(false);
    try {
      await apiFetch("/seed/demo", { method: "POST", body: { nicheId: "ecommerce" } });
      setSeeded(true); setTimeout(() => setSeeded(false), 5000);
    } catch (err: any) { setError(err.message ?? "Seeding failed"); }
    finally { setSeeding(false); }
  };

  const busy = demoLoading !== null || seeding || isSubmitting;

  return (
    <div className="min-h-screen flex" style={{ background: "var(--color-bg)" }}>
      {/* LEFT PANEL */}
      <aside className="hidden lg:flex flex-col w-[480px] xl:w-[520px] shrink-0 relative overflow-hidden"
        style={{ background: "var(--color-brand)" }}>
        <div className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full opacity-10"
          style={{ background: "var(--color-accent)", filter: "blur(60px)" }} />
        <div className="pointer-events-none absolute bottom-0 right-0 h-64 w-64 rounded-full opacity-10"
          style={{ background: "#0ea5e9", filter: "blur(48px)" }} />
        <div className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{ backgroundImage: "radial-gradient(circle, var(--color-fg) 1px, transparent 1px)", backgroundSize: "28px 28px" }} />

        <div className="relative flex flex-col flex-1 p-10 xl:p-12">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl font-black text-sm text-white"
              style={{ background: "var(--color-accent)" }}>
              <ShoppingBag size={16} />
            </div>
            <span className="text-sm font-bold tracking-wide" style={{ color: "var(--color-fg)" }}>E-COMMERCE HUB</span>
          </div>

          <div className="mt-12 xl:mt-16">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold"
              style={{ borderColor: "rgba(255,255,255,0.12)", background: "rgba(255,255,255,0.06)", color: "var(--color-muted)" }}>
              <span className="h-1.5 w-1.5 rounded-full animate-pulse" style={{ background: "#34d399" }} />
              Multi-vendor platform · Live demo
            </div>
            <h1 className="text-3xl xl:text-4xl font-bold leading-tight tracking-tight" style={{ color: "var(--color-fg)" }}>
              Commerce management<br />for modern vendors.
            </h1>
            <p className="mt-4 text-sm leading-relaxed" style={{ color: "var(--color-muted)" }}>
              Multi-vendor product catalog, real-time order management, and payout tracking — built for scale.
            </p>
          </div>

          <div className="mt-10 flex flex-col gap-5">
            {FEATURES.map((f) => (
              <div key={f.title} className="flex items-start gap-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                  style={{ background: `color-mix(in srgb, ${f.color} 16%, transparent)` }}>
                  <f.icon size={15} style={{ color: f.color }} />
                </div>
                <div>
                  <p className="text-sm font-semibold" style={{ color: "var(--color-fg)" }}>{f.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed" style={{ color: "var(--color-muted)" }}>{f.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex-1" />

          <div className="mt-8 flex items-center gap-0 rounded-2xl border overflow-hidden"
            style={{ borderColor: "rgba(255,255,255,0.08)" }}>
            {STATS.map((s, i) => (
              <div key={s.label} className="flex flex-1 flex-col items-center py-4 px-3"
                style={{ borderLeft: i > 0 ? "1px solid rgba(255,255,255,0.08)" : "none", background: "rgba(255,255,255,0.03)" }}>
                <p className="text-xl font-bold tabular-nums" style={{ color: "var(--color-accent)" }}>{s.value}</p>
                <p className="mt-0.5 text-[11px]" style={{ color: "var(--color-muted)" }}>{s.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <ShieldCheck size={12} style={{ color: "var(--color-muted)" }} />
              <span className="text-[11px]" style={{ color: "var(--color-muted)" }}>SOC 2 Type II</span>
            </div>
            <div className="h-3 w-px" style={{ background: "rgba(255,255,255,0.1)" }} />
            <span className="text-[11px]" style={{ color: "var(--color-muted)" }}>256-bit TLS</span>
            <div className="h-3 w-px" style={{ background: "rgba(255,255,255,0.1)" }} />
            <span className="text-[11px]" style={{ color: "var(--color-muted)" }}>PCI DSS</span>
          </div>
        </div>
      </aside>

      {/* RIGHT PANEL */}
      <main className="flex flex-1 flex-col overflow-y-auto">
        <div className="flex flex-1 flex-col items-center justify-center px-6 py-12">
          <div className="w-full max-w-[420px]">

            <div className="mb-8 flex items-center gap-3 lg:hidden">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl font-black text-sm text-white"
                style={{ background: "var(--color-accent)" }}><ShoppingBag size={14} /></div>
              <span className="text-sm font-bold tracking-wide text-[var(--color-fg)]">E-COMMERCE HUB</span>
            </div>

            <div className="mb-8">
              <h2 className="text-2xl font-bold text-[var(--color-fg)]">Welcome back</h2>
              <p className="mt-1 text-sm text-[var(--color-muted)]">Sign in to your account to continue.</p>
            </div>

            {error && <Alert variant="danger" className="mb-5" onClose={() => setError(null)}>{error}</Alert>}

            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">Email address</label>
                <input type="email" placeholder="you@company.com" autoComplete="email"
                  {...register("email", { required: "Email is required" })}
                  className="h-11 rounded-xl border px-4 text-sm outline-none transition-all"
                  style={{ borderColor: errors.email ? "#f87171" : "var(--color-border)", background: "var(--color-surface)", color: "var(--color-fg)" }}
                  onFocus={e => { if (!errors.email) e.target.style.borderColor = "var(--color-accent)"; }}
                  onBlur={e  => { if (!errors.email) e.target.style.borderColor = "var(--color-border)"; }} />
                {errors.email && <p className="text-xs text-red-400">{errors.email.message}</p>}
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">Password</label>
                <div className="relative">
                  <input type={showPw ? "text" : "password"} placeholder="••••••••••" autoComplete="current-password"
                    {...register("password", { required: "Password is required" })}
                    className="h-11 w-full rounded-xl border px-4 pr-11 text-sm outline-none transition-all"
                    style={{ borderColor: errors.password ? "#f87171" : "var(--color-border)", background: "var(--color-surface)", color: "var(--color-fg)" }}
                    onFocus={e => { if (!errors.password) e.target.style.borderColor = "var(--color-accent)"; }}
                    onBlur={e  => { if (!errors.password) e.target.style.borderColor = "var(--color-border)"; }} />
                  <button type="button" onClick={() => setShowPw(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded transition-colors"
                    style={{ color: "var(--color-muted)" }} tabIndex={-1}>
                    {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                {errors.password && <p className="text-xs text-red-400">{errors.password.message}</p>}
              </div>

              <button type="submit" disabled={isSubmitting || busy}
                className="mt-1 flex h-11 w-full items-center justify-center gap-2 rounded-xl font-semibold text-sm transition-all disabled:opacity-60"
                style={{ background: "var(--color-accent)", color: "var(--color-accent-fg)" }}>
                {isSubmitting ? <><Spinner color="var(--color-accent-fg)" size={14} />Signing in…</> : <>Sign In<ArrowRight size={15} /></>}
              </button>
            </form>

            <div className="relative my-7">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-[var(--color-border)]" /></div>
              <div className="relative flex justify-center">
                <span className="px-3 text-[11px] font-semibold uppercase tracking-widest"
                  style={{ background: "var(--color-bg)", color: "var(--color-muted)" }}>Demo Environment</span>
              </div>
            </div>

            <button onClick={handleSeedAll} disabled={busy}
              className="mb-4 flex h-10 w-full items-center justify-center gap-2.5 rounded-xl border text-sm font-semibold transition-all disabled:opacity-50"
              style={{ borderColor: seeded ? "#34d399" : "rgba(255,255,255,0.12)", background: seeded ? "color-mix(in srgb, #34d399 10%, transparent)" : "var(--color-surface)", color: seeded ? "#34d399" : "var(--color-muted)" }}>
              {seeding ? <Spinner color="var(--color-muted)" size={13} /> : seeded ? <CheckCircle2 size={14} /> : <Database size={14} />}
              {seeding ? "Seeding demo data…" : seeded ? "Demo data seeded" : "Seed All Demo Data"}
            </button>

            <div className="flex flex-col gap-2.5">
              {DEMO_ACCOUNTS.map((acc) => {
                const isLoading = demoLoading === acc.email;
                return (
                  <button key={acc.email} onClick={() => handleDemo(acc.email)} disabled={busy}
                    className="group relative flex items-center gap-4 rounded-2xl border p-4 text-left transition-all disabled:opacity-50 overflow-hidden"
                    style={{ borderColor: isLoading ? acc.color : "var(--color-border)", background: isLoading ? `color-mix(in srgb, ${acc.color} 6%, var(--color-surface))` : "var(--color-surface)" }}
                    onMouseEnter={e => { if (!busy) { (e.currentTarget as HTMLElement).style.borderColor = acc.color; (e.currentTarget as HTMLElement).style.background = `color-mix(in srgb, ${acc.color} 4%, var(--color-surface))`; } }}
                    onMouseLeave={e => { if (!isLoading) { (e.currentTarget as HTMLElement).style.borderColor = "var(--color-border)"; (e.currentTarget as HTMLElement).style.background = "var(--color-surface)"; } }}>
                    <div className="absolute left-0 top-0 bottom-0 w-0.5 rounded-l-2xl transition-all"
                      style={{ background: acc.color, opacity: isLoading ? 1 : 0 }} />
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-black"
                      style={{ background: `color-mix(in srgb, ${acc.color} 16%, transparent)`, color: acc.color }}>
                      {isLoading ? <Spinner color={acc.color} size={16} /> : acc.label[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-[var(--color-fg)]">{acc.label}</p>
                        <span className="rounded-full px-2 py-0.5 text-[10px] font-semibold leading-none"
                          style={{ background: `color-mix(in srgb, ${acc.color} 12%, transparent)`, color: acc.color }}>{acc.role}</span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-[var(--color-muted)] truncate">{acc.sub}</p>
                      <div className="mt-2 flex items-center gap-2 flex-wrap">
                        {acc.perms.map(p => (
                          <span key={p} className="flex items-center gap-1 text-[10px] font-medium" style={{ color: "var(--color-muted)" }}>
                            <span className="h-1 w-1 rounded-full" style={{ background: acc.color }} />{p}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-all"
                      style={{ background: `color-mix(in srgb, ${acc.color} 10%, transparent)`, color: acc.color }}>
                      <ChevronRight size={14} />
                    </div>
                  </button>
                );
              })}
            </div>

            <p className="mt-4 text-center text-[11px]" style={{ color: "var(--color-muted)" }}>
              All demo accounts use password{" "}
              <code className="rounded px-1.5 py-0.5 font-mono text-[11px]"
                style={{ background: "var(--color-surface)", color: "var(--color-fg)", border: "1px solid var(--color-border)" }}>Demo@1234</code>
            </p>

            <div className="mt-6 rounded-xl border px-4 py-3 text-center"
              style={{ borderColor: "color-mix(in srgb, var(--color-border) 55%, transparent)", background: "var(--color-surface)" }}>
              <p className="text-sm text-[var(--color-muted)]">
                New customer?{" "}
                <a href="/register" className="font-semibold transition-colors" style={{ color: "var(--color-accent)" }}>
                  Create a free account →
                </a>
              </p>
            </div>
          </div>
        </div>
        <footer className="flex items-center justify-between px-8 py-4 text-[11px]" style={{ color: "var(--color-muted)" }}>
          <span>© 2026 E-Commerce Hub · Powered by Nexus</span>
          <div className="flex items-center gap-4"><span>Privacy</span><span>Terms</span><span>Support</span></div>
        </footer>
      </main>
    </div>
  );
}
