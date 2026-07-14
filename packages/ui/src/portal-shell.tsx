"use client";

import * as React from "react";
import { Sun, Moon, Menu, LogOut, ChevronLeft, ChevronRight, User, KeyRound, ChevronDown } from "lucide-react";
import { useTheme } from "./theme";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  href: string;
  badge?: number;
}

export interface NavGroup {
  label?: string;
  items: NavItem[];
}

export interface PortalShellProps {
  navGroups:          NavGroup[];
  logo:               React.ReactNode;
  brandName:          string;
  user:               { name: string; email: string; avatar?: string };
  activeHref:         string;
  onLogout:           () => void;
  action?:            React.ReactNode;
  profileHref?:       string;
  changePasswordHref?: string;
  children:           React.ReactNode;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function UserAvatar({ name, avatar, size = "md" }: { name: string; avatar?: string; size?: "sm" | "md" }) {
  const cls = size === "sm" ? "h-7 w-7 text-[10px]" : "h-8 w-8 text-xs";
  if (avatar) return <img src={avatar} alt={name} className={`${cls} rounded-full object-cover shrink-0`} />;
  return (
    <div
      className={`${cls} flex shrink-0 items-center justify-center rounded-full font-semibold`}
      style={{ background: "color-mix(in srgb, var(--color-accent) 18%, transparent)", color: "var(--color-accent)" }}
    >
      {name[0]?.toUpperCase()}
    </div>
  );
}

function ThemeToggle() {
  const { darkMode, toggleDarkMode } = useTheme();
  return (
    <button
      onClick={toggleDarkMode}
      title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
      className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-muted)] hover:bg-[var(--color-hover)] hover:text-[var(--color-fg)] transition-colors"
    >
      {darkMode ? <Sun size={15} /> : <Moon size={15} />}
    </button>
  );
}

// ─── User menu (avatar dropdown) ───────────────────────────────────────────────

function UserMenu({
  user, onLogout, profileHref, changePasswordHref,
}: {
  user: { name: string; email: string; avatar?: string };
  onLogout: () => void;
  profileHref?: string;
  changePasswordHref?: string;
}) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", handler);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  const items: { label: string; icon: React.ReactNode; href?: string; onClick?: () => void; danger?: boolean }[] = [
    ...(profileHref        ? [{ label: "Profile",         icon: <User size={15} />,     href: profileHref }] : []),
    ...(changePasswordHref ? [{ label: "Change Password", icon: <KeyRound size={15} />, href: changePasswordHref }] : []),
    { label: "Sign out", icon: <LogOut size={15} />, onClick: onLogout, danger: true },
  ];

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(v => !v)}
        className="flex items-center gap-1.5 rounded-full pl-0.5 pr-1.5 py-0.5 transition-colors"
        style={{ background: open ? "var(--color-hover)" : "transparent" }}
        onMouseEnter={e => { if (!open) (e.currentTarget as HTMLElement).style.background = "var(--color-hover)"; }}
        onMouseLeave={e => { if (!open) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
        aria-haspopup="menu"
        aria-expanded={open}
        title={user.name}
      >
        <UserAvatar name={user.name} avatar={user.avatar} size="sm" />
        <ChevronDown
          size={14}
          style={{ color: "var(--color-muted)", transform: open ? "rotate(180deg)" : "none", transition: "transform 0.15s" }}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-[calc(100%+8px)] w-60 rounded-xl overflow-hidden z-50 animate-[usermenu-in_0.12s_ease-out]"
          style={{
            background: "var(--color-surface)",
            border:     "1px solid color-mix(in srgb, var(--color-border) 55%, transparent)",
            boxShadow:  "0 8px 28px rgba(0,0,0,0.18), 0 2px 6px rgba(0,0,0,0.08)",
          }}
        >
          {/* Header */}
          <div
            className="flex items-center gap-3 px-3.5 py-3"
            style={{ borderBottom: "1px solid color-mix(in srgb, var(--color-border) 45%, transparent)" }}
          >
            <UserAvatar name={user.name} avatar={user.avatar} />
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate" style={{ color: "var(--color-fg)" }}>{user.name}</p>
              <p className="text-xs truncate" style={{ color: "var(--color-muted)" }}>{user.email}</p>
            </div>
          </div>

          {/* Items */}
          <div className="p-1.5">
            {items.map(item => {
              const content = (
                <>
                  <span className="flex h-4 w-4 items-center justify-center shrink-0">{item.icon}</span>
                  <span>{item.label}</span>
                </>
              );
              const cls = "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors text-left";
              const color = item.danger ? "#f87171" : "var(--color-fg)";
              const hoverBg = item.danger
                ? "color-mix(in srgb, #f87171 12%, transparent)"
                : "var(--color-hover)";

              return item.href ? (
                <a
                  key={item.label}
                  href={item.href}
                  role="menuitem"
                  className={cls}
                  style={{ color }}
                  onClick={() => setOpen(false)}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = hoverBg; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                >
                  {content}
                </a>
              ) : (
                <button
                  key={item.label}
                  role="menuitem"
                  className={cls}
                  style={{ color }}
                  onClick={() => { setOpen(false); item.onClick?.(); }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = hoverBg; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                >
                  {content}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <style>{`
        @keyframes usermenu-in {
          from { opacity: 0; transform: translateY(-4px) scale(0.98); }
          to   { opacity: 1; transform: translateY(0)    scale(1); }
        }
      `}</style>
    </div>
  );
}

// ─── Sidebar nav item ─────────────────────────────────────────────────────────

function SidebarNavItem({
  item, isActive, collapsed, sidebarStyle,
}: {
  item: NavItem;
  isActive: boolean;
  collapsed: boolean;
  sidebarStyle?: string;
}) {
  const isOutlined = sidebarStyle === "outlined";

  return (
    <a
      href={item.href}
      title={collapsed ? item.label : undefined}
      className={[
        "relative flex items-center gap-3 rounded-xl transition-all duration-150",
        collapsed ? "h-11 w-11 justify-center mx-auto" : "h-11 px-3",
        isActive ? "font-semibold" : "hover:text-[var(--color-sidebar-fg)]",
      ].join(" ")}
      style={
        isActive
          ? isOutlined
            ? {
                boxShadow:  "inset 2px 0 0 var(--color-accent)",
                color:      "var(--color-accent)",
                background: "color-mix(in srgb, var(--color-accent) 7%, transparent)",
              }
            : { background: "color-mix(in srgb, var(--color-accent) 15%, transparent)", color: "var(--color-accent)" }
          : { color: "var(--color-sidebar-muted)" }
      }
      onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = "var(--color-hover)"; }}
      onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = ""; }}
    >
      <span className="shrink-0 flex items-center justify-center w-5 h-5">{item.icon}</span>
      {!collapsed && <span className="flex-1 text-sm truncate">{item.label}</span>}
      {!collapsed && item.badge !== undefined && item.badge > 0 && (
        <span
          className="ml-auto rounded-full px-1.5 py-px text-[10px] font-bold"
          style={{ background: "var(--color-accent)", color: "var(--color-accent-fg)" }}
        >
          {item.badge > 99 ? "99+" : item.badge}
        </span>
      )}
      {collapsed && item.badge !== undefined && item.badge > 0 && (
        <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-[var(--color-accent)]" />
      )}
    </a>
  );
}

// ─── Full sidebar content ─────────────────────────────────────────────────────

function SidebarContent({
  navGroups, logo, brandName, user, activeHref, onLogout, collapsed, sidebarStyle,
}: Omit<PortalShellProps, "children" | "action"> & { collapsed: boolean; sidebarStyle?: string }) {
  return (
    <div className="flex h-full flex-col">
      {/* Logo */}
      <div
        className={[
          "flex h-[60px] shrink-0 items-center border-b gap-3 transition-all duration-300",
          collapsed ? "justify-center px-0" : "px-5",
        ].join(" ")}
        style={{ borderColor: "color-mix(in srgb, var(--color-sidebar-muted) 25%, transparent)" }}
      >
        <span className="shrink-0">{logo}</span>
        <span
          className={[
            "text-sm font-bold whitespace-nowrap transition-all duration-300 overflow-hidden",
            collapsed ? "max-w-0 opacity-0" : "max-w-[160px] opacity-100",
          ].join(" ")}
          style={{ color: "var(--color-sidebar-fg)" }}
        >
          {brandName}
        </span>
      </div>

      {/* Nav */}
      <nav className={["flex-1 overflow-y-auto py-3 space-y-5", collapsed ? "px-2" : "px-3"].join(" ")}>
        {navGroups.map((group, gi) => (
          <div key={gi} className="space-y-0.5">
            {group.label && !collapsed && (
              <p
                className="px-3 py-1 text-[10px] uppercase tracking-widest font-semibold"
                style={{ color: "var(--color-sidebar-muted)", opacity: 0.7 }}
              >
                {group.label}
              </p>
            )}
            {group.items.map(item => (
              <SidebarNavItem
                key={item.id}
                item={item}
                isActive={activeHref === item.href}
                collapsed={collapsed}
                sidebarStyle={sidebarStyle}
              />
            ))}
          </div>
        ))}
      </nav>

      {/* User footer */}
      <div
        className={["shrink-0 border-t py-3 transition-all duration-300", collapsed ? "px-2" : "px-3"].join(" ")}
        style={{ borderColor: "color-mix(in srgb, var(--color-sidebar-muted) 25%, transparent)" }}
      >
        {collapsed ? (
          <button
            onClick={onLogout}
            title={`Sign out (${user.name})`}
            className="flex h-11 w-11 mx-auto items-center justify-center rounded-xl transition-colors"
            style={{ color: "var(--color-sidebar-muted)" }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "var(--color-hover)"; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = ""; }}
          >
            <LogOut size={17} />
          </button>
        ) : (
          <div className="flex items-center gap-3 px-1">
            <UserAvatar name={user.name} avatar={user.avatar} />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold truncate" style={{ color: "var(--color-sidebar-fg)" }}>{user.name}</p>
              <p className="text-[10px] truncate" style={{ color: "var(--color-sidebar-muted)" }}>{user.email}</p>
            </div>
            <button
              onClick={onLogout}
              title="Sign out"
              className="shrink-0 p-1.5 rounded-lg transition-colors"
              style={{ color: "var(--color-sidebar-muted)" }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "var(--color-hover)"; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = ""; }}
            >
              <LogOut size={15} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Topbar ───────────────────────────────────────────────────────────────────

function Topbar({
  onHamburger, logo, brandName, user, action, sidebarMode, onLogout, profileHref, changePasswordHref,
}: {
  onHamburger?: () => void;
  logo: React.ReactNode;
  brandName: string;
  user: { name: string; email: string; avatar?: string };
  action?: React.ReactNode;
  sidebarMode?: boolean;
  onLogout: () => void;
  profileHref?: string;
  changePasswordHref?: string;
}) {
  return (
    <header
      className="flex h-[60px] shrink-0 items-center gap-3 px-4 relative z-20"
      style={{ borderBottom: "1px solid color-mix(in srgb, var(--color-border) 50%, transparent)", background: "var(--color-surface)" }}
    >
      {onHamburger && (
        <button
          onClick={onHamburger}
          className="rounded-lg p-2 transition-colors lg:hidden"
          style={{ color: "var(--color-muted)" }}
          aria-label="Open menu"
        >
          <Menu size={18} />
        </button>
      )}
      {sidebarMode && (
        <div className="flex items-center gap-2 lg:hidden">
          <span className="shrink-0">{logo}</span>
          <span className="text-sm font-bold truncate" style={{ color: "var(--color-fg)" }}>{brandName}</span>
        </div>
      )}
      <div className="flex-1" />
      {action && <div className="hidden sm:block">{action}</div>}
      <ThemeToggle />
      <UserMenu user={user} onLogout={onLogout} profileHref={profileHref} changePasswordHref={changePasswordHref} />
    </header>
  );
}

// ─── PortalShell ──────────────────────────────────────────────────────────────

export function PortalShell({
  navGroups, logo, brandName, user, activeHref, onLogout, action, profileHref, changePasswordHref, children,
}: PortalShellProps) {
  const { theme, sidebarCollapsed, toggleSidebar } = useTheme();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const layoutMode   = theme.layoutMode   ?? "sidebar";
  const sidebarStyle = (theme.sidebarStyle ?? "solid") as string;

  React.useEffect(() => { setMobileOpen(false); }, [activeHref]);

  const sharedSidebarProps = { navGroups, logo, brandName, user, activeHref, onLogout };
  const sidebarWidth = sidebarCollapsed ? 60 : 240;

  // ── Top nav layout ──
  if (layoutMode === "topnav") {
    const allItems = navGroups.flatMap(g => g.items);
    return (
      <div
        className="flex flex-col overflow-hidden"
        style={{ height: "100dvh", background: "var(--color-bg)", color: "var(--color-fg)" }}
      >
        <header
          className="flex h-[60px] shrink-0 items-center gap-2 px-4 relative z-20"
          style={{ borderBottom: "1px solid color-mix(in srgb, var(--color-border) 50%, transparent)", background: "var(--color-brand)" }}
        >
          <div className="flex items-center gap-3 shrink-0 mr-4">
            {logo}
            <span className="text-sm font-bold hidden sm:block" style={{ color: "var(--color-sidebar-fg)" }}>{brandName}</span>
          </div>
          <nav className="hidden lg:flex items-center gap-1 flex-1">
            {allItems.map(item => {
              const isActive = activeHref === item.href;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  className={["flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all", isActive ? "font-semibold" : ""].join(" ")}
                  style={isActive
                    ? { background: "color-mix(in srgb, var(--color-accent) 18%, transparent)", color: "var(--color-accent)" }
                    : { color: "var(--color-sidebar-muted)" }}
                >
                  <span className="flex items-center w-4 h-4">{item.icon}</span>
                  <span>{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="rounded-full bg-[var(--color-accent)] px-1.5 text-[10px] font-bold" style={{ color: "var(--color-accent-fg)" }}>
                      {item.badge}
                    </span>
                  )}
                </a>
              );
            })}
          </nav>
          <div className="flex-1 lg:flex-none" />
          {action && <div className="hidden sm:block">{action}</div>}
          <ThemeToggle />
          <button
            onClick={() => setMobileOpen(true)}
            className="rounded-lg p-2 transition-colors lg:hidden"
            style={{ color: "var(--color-sidebar-muted)" }}
          >
            <Menu size={18} />
          </button>
          <div className="hidden lg:flex items-center ml-2">
            <UserMenu user={user} onLogout={onLogout} profileHref={profileHref} changePasswordHref={changePasswordHref} />
          </div>
        </header>

        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
            <aside className="absolute left-0 top-0 bottom-0 w-72 border-r z-10" style={{ background: "var(--color-brand)", borderColor: "var(--color-border)" }}>
              <SidebarContent {...sharedSidebarProps} collapsed={false} sidebarStyle={sidebarStyle} />
            </aside>
          </div>
        )}

        <main className="flex-1 overflow-y-auto p-5 sm:p-7">{children}</main>
      </div>
    );
  }

  // ── Sidebar / Compact layouts ──
  const collapsed   = layoutMode === "compact" ? true : sidebarCollapsed;
  const canCollapse = layoutMode === "sidebar";

  // Compute per-style visual properties
  const isFloating = sidebarStyle === "floating";
  const isGlass    = sidebarStyle === "glass";
  const isMinimal  = sidebarStyle === "minimal";
  const isOutlined = sidebarStyle === "outlined";

  const asideBg =
    isGlass    ? `${theme.colorBrand}CC` :        // 80 % opacity hex
    isMinimal  ? "var(--color-surface)"  :
    isOutlined ? "var(--color-bg)"       :
    isFloating ? "transparent"           :
                 "var(--color-brand)";             // solid (default)

  const asideBorderRight =
    isGlass              ? "1px solid rgba(255,255,255,0.08)"                                      :
    isFloating           ? "none"                                                                   :
    isMinimal || isOutlined ? "1px solid var(--color-border)"                                      :
                           `1px solid color-mix(in srgb, var(--color-border) 80%, transparent)`;

  const asideExtraStyle: React.CSSProperties = isGlass
    ? { backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)" }
    : {};

  return (
    <div
      className="relative flex overflow-hidden"
      style={{ height: "100dvh", background: "var(--color-bg)", color: "var(--color-fg)" }}
    >
      {/* Desktop sidebar */}
      <aside
        className="hidden lg:flex lg:shrink-0 lg:flex-col transition-[width] duration-300 ease-in-out"
        style={{
          height:      "100dvh",
          width:       collapsed ? 60 : sidebarWidth,
          background:  asideBg,
          borderRight: asideBorderRight,
          overflow:    "visible",
          ...asideExtraStyle,
        }}
      >
        {isFloating ? (
          /* Floating card — inner wrapper so margin + rounded corners are purely visual */
          <div
            style={{
              margin:        "10px 0 10px 10px",
              height:        "calc(100dvh - 20px)",
              borderRadius:  14,
              background:    "var(--color-surface)",
              border:        "1px solid var(--color-border)",
              boxShadow:     "0 8px 32px rgba(0,0,0,0.18), 0 2px 8px rgba(0,0,0,0.08)",
              overflow:      "hidden",
              display:       "flex",
              flexDirection: "column",
            }}
          >
            <SidebarContent {...sharedSidebarProps} collapsed={collapsed} sidebarStyle={sidebarStyle} />
          </div>
        ) : (
          <SidebarContent {...sharedSidebarProps} collapsed={collapsed} sidebarStyle={sidebarStyle} />
        )}
      </aside>

      {/* Collapse toggle — lives at shell level so it's never clipped */}
      {canCollapse && (
        <button
          onClick={toggleSidebar}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="absolute z-30 hidden lg:flex items-center justify-center rounded-full transition-[left] duration-300 ease-in-out"
          style={{
            top:       30,
            left:      collapsed ? 60 : sidebarWidth,
            width:     26,
            height:    26,
            transform: "translate(-50%, -50%)",
            border:    "1px solid color-mix(in srgb, var(--color-border) 60%, transparent)",
            background: "var(--color-surface)",
            color:     "var(--color-muted)",
            boxShadow: "0 2px 8px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.06)",
          }}
          onMouseEnter={e => {
            const el = e.currentTarget as HTMLElement;
            el.style.color = "var(--color-accent)";
            el.style.borderColor = "var(--color-accent)";
          }}
          onMouseLeave={e => {
            const el = e.currentTarget as HTMLElement;
            el.style.color = "var(--color-muted)";
            el.style.borderColor = "var(--color-border)";
          }}
        >
          {collapsed ? <ChevronRight size={12} strokeWidth={2.5} /> : <ChevronLeft size={12} strokeWidth={2.5} />}
        </button>
      )}

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside
            className="absolute left-0 top-0 bottom-0 border-r z-10"
            style={{ width: 260, background: "var(--color-brand)", borderColor: "var(--color-border)" }}
          >
            <SidebarContent {...sharedSidebarProps} collapsed={false} sidebarStyle={sidebarStyle} />
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex flex-1 flex-col overflow-hidden min-w-0">
        <Topbar
          onHamburger={() => setMobileOpen(true)}
          logo={logo}
          brandName={brandName}
          user={user}
          action={action}
          sidebarMode
          onLogout={onLogout}
          profileHref={profileHref}
          changePasswordHref={changePasswordHref}
        />
        <main className="flex-1 overflow-y-auto p-5 sm:p-7">{children}</main>
      </div>
    </div>
  );
}