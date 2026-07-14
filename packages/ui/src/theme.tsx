"use client";

import * as React from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

export type LayoutMode   = "sidebar" | "compact" | "topnav";
export type FontKey      = "system" | "inter" | "roboto" | "dm-sans" | "jakarta" | "outfit";
export type SidebarStyle = "solid" | "minimal" | "floating" | "glass" | "outlined";

export interface NexusTheme {
  // Content area
  colorBg:         string;
  colorSurface:    string;
  colorBorder:     string;
  colorFg:         string;
  colorMuted:      string;
  // Sidebar
  colorBrand:      string;   // sidebar background
  colorSidebarFg:  string;   // sidebar text (may differ from colorFg in split light/dark)
  colorSidebarMuted: string; // sidebar muted text
  // Accent
  colorAccent:     string;
  colorAccentFg:   string;
  // Computed hover tint — rgba(white) for dark, rgba(black) for light
  colorHover:      string;
  // Layout & typography — stored alongside colors for one-save
  layoutMode:      LayoutMode;
  fontFamily:      FontKey;
  sidebarStyle?:   SidebarStyle;
}

// ─── Font definitions ─────────────────────────────────────────────────────────

export const FONTS: Record<FontKey, { label: string; stack: string; url?: string }> = {
  system:   { label: "System default", stack: "system-ui,-apple-system,sans-serif" },
  inter:    { label: "Inter",          stack: "'Inter',system-ui,sans-serif",          url: "https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" },
  roboto:   { label: "Roboto",         stack: "'Roboto',system-ui,sans-serif",          url: "https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700&display=swap" },
  "dm-sans":{ label: "DM Sans",        stack: "'DM Sans',system-ui,sans-serif",        url: "https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&display=swap" },
  jakarta:  { label: "Plus Jakarta",   stack: "'Plus Jakarta Sans',system-ui,sans-serif", url: "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap" },
  outfit:   { label: "Outfit",         stack: "'Outfit',system-ui,sans-serif",          url: "https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap" },
};

// ─── Dark presets ─────────────────────────────────────────────────────────────

const D: Pick<NexusTheme, "layoutMode" | "fontFamily"> = { layoutMode: "sidebar", fontFamily: "inter" };

export const THEME_PRESETS: Record<string, NexusTheme> = {
  fintech: {
    ...D,
    colorBg: "#0A1628", colorSurface: "#0F1F3D", colorBorder: "#1E3A5F",
    colorFg: "#E8EDF5", colorMuted: "#6B7A99",
    colorBrand: "#0D2B4E", colorSidebarFg: "#E8EDF5", colorSidebarMuted: "#6B7A99",
    colorAccent: "#02C39A", colorAccentFg: "#ffffff", colorHover: "rgba(255,255,255,0.06)",
  },
  healthcare: {
    ...D,
    colorBg: "#0B1A24", colorSurface: "#102030", colorBorder: "#1A3545",
    colorFg: "#E6EFF5", colorMuted: "#607080",
    colorBrand: "#0D2535", colorSidebarFg: "#E6EFF5", colorSidebarMuted: "#607080",
    colorAccent: "#00B4D8", colorAccentFg: "#ffffff", colorHover: "rgba(255,255,255,0.06)",
  },
  "voice-agent": {
    ...D,
    colorBg: "#0D0D1A", colorSurface: "#14142B", colorBorder: "#2A2A55",
    colorFg: "#E8E8FF", colorMuted: "#6060A0",
    colorBrand: "#1A1A40", colorSidebarFg: "#E8E8FF", colorSidebarMuted: "#6060A0",
    colorAccent: "#7C3AED", colorAccentFg: "#ffffff", colorHover: "rgba(255,255,255,0.06)",
  },
  "real-estate": {
    ...D,
    colorBg: "#0F1410", colorSurface: "#141C15", colorBorder: "#243325",
    colorFg: "#E6F0E7", colorMuted: "#5A7060",
    colorBrand: "#162018", colorSidebarFg: "#E6F0E7", colorSidebarMuted: "#5A7060",
    colorAccent: "#22C55E", colorAccentFg: "#ffffff", colorHover: "rgba(255,255,255,0.06)",
  },
  ecommerce: {
    ...D,
    colorBg: "#12080A", colorSurface: "#1C0F13", colorBorder: "#3D1F28",
    colorFg: "#F5E6EA", colorMuted: "#8A5565",
    colorBrand: "#200F14", colorSidebarFg: "#F5E6EA", colorSidebarMuted: "#8A5565",
    colorAccent: "#F43F5E", colorAccentFg: "#ffffff", colorHover: "rgba(255,255,255,0.06)",
  },
  hr: {
    ...D,
    colorBg: "#0F1118", colorSurface: "#151821", colorBorder: "#252C3D",
    colorFg: "#E6E8F5", colorMuted: "#5A607A",
    colorBrand: "#161B28", colorSidebarFg: "#E6E8F5", colorSidebarMuted: "#5A607A",
    colorAccent: "#6366F1", colorAccentFg: "#ffffff", colorHover: "rgba(255,255,255,0.06)",
  },
  education: {
    ...D,
    colorBg: "#110F08", colorSurface: "#1C1A10", colorBorder: "#3D3820",
    colorFg: "#F5F0E6", colorMuted: "#8A7A50",
    colorBrand: "#201E12", colorSidebarFg: "#F5F0E6", colorSidebarMuted: "#8A7A50",
    colorAccent: "#F59E0B", colorAccentFg: "#000000", colorHover: "rgba(255,255,255,0.06)",
  },
  legal: {
    ...D,
    colorBg: "#0F0F10", colorSurface: "#181819", colorBorder: "#2E2E30",
    colorFg: "#EBEBF0", colorMuted: "#666670",
    colorBrand: "#1A1A1C", colorSidebarFg: "#EBEBF0", colorSidebarMuted: "#666670",
    colorAccent: "#E2C87A", colorAccentFg: "#000000", colorHover: "rgba(255,255,255,0.06)",
  },
  agency: {
    ...D,
    colorBg: "#0D0A12", colorSurface: "#14101C", colorBorder: "#2D2540",
    colorFg: "#EDE8F5", colorMuted: "#6A5A88",
    colorBrand: "#181022", colorSidebarFg: "#EDE8F5", colorSidebarMuted: "#6A5A88",
    colorAccent: "#A855F7", colorAccentFg: "#ffffff", colorHover: "rgba(255,255,255,0.06)",
  },
  logistics: {
    ...D,
    colorBg: "#100C08", colorSurface: "#1A1510", colorBorder: "#352A1E",
    colorFg: "#F0EAE2", colorMuted: "#7A6550",
    colorBrand: "#1E180F", colorSidebarFg: "#F0EAE2", colorSidebarMuted: "#7A6550",
    colorAccent: "#F97316", colorAccentFg: "#ffffff", colorHover: "rgba(255,255,255,0.06)",
  },
  default: {
    ...D,
    colorBg: "#0A0A0F", colorSurface: "#111118", colorBorder: "#1E1E2E",
    colorFg: "#E8E8F0", colorMuted: "#58586A",
    colorBrand: "#13131F", colorSidebarFg: "#E8E8F0", colorSidebarMuted: "#58586A",
    colorAccent: "#6366F1", colorAccentFg: "#ffffff", colorHover: "rgba(255,255,255,0.06)",
  },
};

// ─── Light presets — white sidebar with dark text ─────────────────────────────

export const LIGHT_THEME_PRESETS: Record<string, NexusTheme> = {
  fintech: {
    ...D,
    colorBg: "#F5F7FA", colorSurface: "#FFFFFF", colorBorder: "#E2E8F0",
    colorFg: "#1A2335", colorMuted: "#64748B",
    colorBrand: "#FFFFFF", colorSidebarFg: "#1A2335", colorSidebarMuted: "#64748B",
    colorAccent: "#02A882", colorAccentFg: "#ffffff", colorHover: "rgba(0,0,0,0.05)",
  },
  healthcare: {
    ...D,
    colorBg: "#F4F8FB", colorSurface: "#FFFFFF", colorBorder: "#DCE8F0",
    colorFg: "#152230", colorMuted: "#5A7080",
    colorBrand: "#FFFFFF", colorSidebarFg: "#152230", colorSidebarMuted: "#5A7080",
    colorAccent: "#0096B4", colorAccentFg: "#ffffff", colorHover: "rgba(0,0,0,0.05)",
  },
  "voice-agent": {
    ...D,
    colorBg: "#F4F2FA", colorSurface: "#FFFFFF", colorBorder: "#DDD8EE",
    colorFg: "#17102A", colorMuted: "#5858A0",
    colorBrand: "#FFFFFF", colorSidebarFg: "#17102A", colorSidebarMuted: "#5858A0",
    colorAccent: "#7C3AED", colorAccentFg: "#ffffff", colorHover: "rgba(0,0,0,0.05)",
  },
  "real-estate": {
    ...D,
    colorBg: "#F3F7F4", colorSurface: "#FFFFFF", colorBorder: "#D5E5D7",
    colorFg: "#161D17", colorMuted: "#5A7060",
    colorBrand: "#FFFFFF", colorSidebarFg: "#161D17", colorSidebarMuted: "#5A7060",
    colorAccent: "#16A34A", colorAccentFg: "#ffffff", colorHover: "rgba(0,0,0,0.05)",
  },
  ecommerce: {
    ...D,
    colorBg: "#FBF4F5", colorSurface: "#FFFFFF", colorBorder: "#EDD5DA",
    colorFg: "#1C0E12", colorMuted: "#8A5565",
    colorBrand: "#FFFFFF", colorSidebarFg: "#1C0E12", colorSidebarMuted: "#8A5565",
    colorAccent: "#E11D48", colorAccentFg: "#ffffff", colorHover: "rgba(0,0,0,0.05)",
  },
  hr: {
    ...D,
    colorBg: "#F3F3FA", colorSurface: "#FFFFFF", colorBorder: "#D8DAEE",
    colorFg: "#141620", colorMuted: "#5A607A",
    colorBrand: "#FFFFFF", colorSidebarFg: "#141620", colorSidebarMuted: "#5A607A",
    colorAccent: "#4F46E5", colorAccentFg: "#ffffff", colorHover: "rgba(0,0,0,0.05)",
  },
  education: {
    ...D,
    colorBg: "#FAF8F0", colorSurface: "#FFFFFF", colorBorder: "#EAE2CC",
    colorFg: "#1A1808", colorMuted: "#8A7A50",
    colorBrand: "#FFFFFF", colorSidebarFg: "#1A1808", colorSidebarMuted: "#8A7A50",
    colorAccent: "#D97706", colorAccentFg: "#ffffff", colorHover: "rgba(0,0,0,0.05)",
  },
  legal: {
    ...D,
    colorBg: "#F7F7F8", colorSurface: "#FFFFFF", colorBorder: "#E2E2E5",
    colorFg: "#131315", colorMuted: "#666670",
    colorBrand: "#FFFFFF", colorSidebarFg: "#131315", colorSidebarMuted: "#666670",
    colorAccent: "#92832A", colorAccentFg: "#ffffff", colorHover: "rgba(0,0,0,0.05)",
  },
  agency: {
    ...D,
    colorBg: "#F6F3FB", colorSurface: "#FFFFFF", colorBorder: "#DDD5EE",
    colorFg: "#160F21", colorMuted: "#6A5A88",
    colorBrand: "#FFFFFF", colorSidebarFg: "#160F21", colorSidebarMuted: "#6A5A88",
    colorAccent: "#9333EA", colorAccentFg: "#ffffff", colorHover: "rgba(0,0,0,0.05)",
  },
  logistics: {
    ...D,
    colorBg: "#FAF6F0", colorSurface: "#FFFFFF", colorBorder: "#EAE0D0",
    colorFg: "#18140E", colorMuted: "#7A6550",
    colorBrand: "#FFFFFF", colorSidebarFg: "#18140E", colorSidebarMuted: "#7A6550",
    colorAccent: "#EA6C10", colorAccentFg: "#ffffff", colorHover: "rgba(0,0,0,0.05)",
  },
  default: {
    ...D,
    colorBg: "#F5F5F8", colorSurface: "#FFFFFF", colorBorder: "#E0E0E8",
    colorFg: "#0F0F18", colorMuted: "#58586A",
    colorBrand: "#FFFFFF", colorSidebarFg: "#0F0F18", colorSidebarMuted: "#58586A",
    colorAccent: "#4F46E5", colorAccentFg: "#ffffff", colorHover: "rgba(0,0,0,0.05)",
  },
};

// ─── localStorage helpers ─────────────────────────────────────────────────────

const DARK_KEY      = "nexus-dark-mode";
const OVERRIDES_KEY = "nexus-theme-overrides";
const SIDEBAR_KEY   = "nexus-sidebar-collapsed";

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try { const v = localStorage.getItem(key); return v ? (JSON.parse(v) as T) : fallback; }
  catch { return fallback; }
}
function writeStorage(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* quota */ }
}
function removeStorage(key: string) {
  if (typeof window === "undefined") return;
  try { localStorage.removeItem(key); } catch { /* noop */ }
}
function getInitialDark(): boolean {
  if (typeof window === "undefined") return false;
  const s = localStorage.getItem(DARK_KEY);
  if (s !== null) return s === "true";
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

// ─── Font loader ──────────────────────────────────────────────────────────────

const _injectedFonts = new Set<string>();

function injectFont(key: FontKey) {
  const def = FONTS[key];
  if (!def?.url || _injectedFonts.has(key) || typeof document === "undefined") return;
  _injectedFonts.add(key);
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = def.url;
  document.head.appendChild(link);
}

// ─── Apply theme to DOM ───────────────────────────────────────────────────────

export function applyTheme(theme: NexusTheme) {
  const r = document.documentElement;
  r.style.setProperty("--color-bg",            theme.colorBg);
  r.style.setProperty("--color-surface",        theme.colorSurface);
  r.style.setProperty("--color-border",         theme.colorBorder);
  r.style.setProperty("--color-fg",             theme.colorFg);
  r.style.setProperty("--color-muted",          theme.colorMuted);
  r.style.setProperty("--color-brand",          theme.colorBrand);
  r.style.setProperty("--color-sidebar-fg",     theme.colorSidebarFg);
  r.style.setProperty("--color-sidebar-muted",  theme.colorSidebarMuted);
  r.style.setProperty("--color-accent",         theme.colorAccent);
  r.style.setProperty("--color-accent-fg",      theme.colorAccentFg);
  r.style.setProperty("--color-hover",          theme.colorHover);
  // Font
  const fontDef = FONTS[theme.fontFamily] ?? FONTS.inter;
  injectFont(theme.fontFamily);
  r.style.setProperty("--font-family", fontDef.stack);
  document.body.style.fontFamily = "var(--font-family)";
}

// ─── Context ──────────────────────────────────────────────────────────────────

export interface ThemeCtx {
  theme:           NexusTheme;
  nicheId:         string;
  darkMode:        boolean;
  sidebarCollapsed: boolean;
  setTheme:        (partial: Partial<NexusTheme>) => void;
  loadTheme:       (full: Partial<NexusTheme>) => void;
  resetTheme:      () => void;
  switchNiche:     (nicheId: string) => void;
  toggleDarkMode:  () => void;
  toggleSidebar:   () => void;
}

const Ctx = React.createContext<ThemeCtx | null>(null);

export interface ThemeProviderProps {
  nicheId?: string;
  children: React.ReactNode;
}

export function ThemeProvider({ nicheId = "default", children }: ThemeProviderProps) {
  const [currentNiche, setCurrentNiche] = React.useState(nicheId);
  const [overrides, setOverrides]       = React.useState<Partial<NexusTheme>>({});
  const [darkMode, setDarkMode]         = React.useState(false);
  const [collapsed, setCollapsed]       = React.useState(false);
  const [hydrated, setHydrated]         = React.useState(false);

  React.useEffect(() => {
    setDarkMode(getInitialDark());
    setOverrides(readStorage<Partial<NexusTheme>>(OVERRIDES_KEY, {}));
    setCollapsed(readStorage<boolean>(SIDEBAR_KEY, false));
    setHydrated(true);
  }, []);

  const theme = React.useMemo<NexusTheme>(() => {
    const presets = darkMode ? THEME_PRESETS : LIGHT_THEME_PRESETS;
    const base    = presets[currentNiche] ?? presets["default"]!;
    return { ...base, ...overrides };
  }, [currentNiche, overrides, darkMode]);

  React.useEffect(() => { if (hydrated) applyTheme(theme); }, [theme, hydrated]);

  const setTheme = React.useCallback((partial: Partial<NexusTheme>) => {
    setOverrides(prev => { const n = { ...prev, ...partial }; writeStorage(OVERRIDES_KEY, n); return n; });
  }, []);

  const loadTheme = React.useCallback((full: Partial<NexusTheme>) => {
    setOverrides(full);
    writeStorage(OVERRIDES_KEY, full);
  }, []);

  const resetTheme = React.useCallback(() => {
    setOverrides({});
    setDarkMode(false);
    removeStorage(OVERRIDES_KEY);
    removeStorage(DARK_KEY);
  }, []);

  const switchNiche = React.useCallback((id: string) => {
    setCurrentNiche(id);
    setOverrides({});
    removeStorage(OVERRIDES_KEY);
  }, []);

  const toggleDarkMode = React.useCallback(() => {
    setDarkMode(prev => { const n = !prev; writeStorage(DARK_KEY, n); return n; });
  }, []);

  const toggleSidebar = React.useCallback(() => {
    setCollapsed(prev => { const n = !prev; writeStorage(SIDEBAR_KEY, n); return n; });
  }, []);

  return (
    <Ctx.Provider value={{ theme, nicheId: currentNiche, darkMode, sidebarCollapsed: collapsed,
      setTheme, loadTheme, resetTheme, switchNiche, toggleDarkMode, toggleSidebar }}>
      {children}
    </Ctx.Provider>
  );
}

export function useTheme(): ThemeCtx {
  const ctx = React.useContext(Ctx);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}

// ─── ThemeEditor ──────────────────────────────────────────────────────────────

type EditorTab = "colors" | "layout" | "fonts";

const COLOR_FIELDS: { key: keyof NexusTheme; label: string; section: string }[] = [
  // Accent
  { key: "colorAccent",      label: "Accent",         section: "Accent" },
  { key: "colorAccentFg",    label: "Accent Text",    section: "Accent" },
  // Content
  { key: "colorBg",          label: "Background",     section: "Content" },
  { key: "colorSurface",     label: "Card / Surface", section: "Content" },
  { key: "colorBorder",      label: "Border",         section: "Content" },
  { key: "colorFg",          label: "Text",           section: "Content" },
  { key: "colorMuted",       label: "Muted Text",     section: "Content" },
  // Sidebar
  { key: "colorBrand",       label: "Sidebar BG",     section: "Sidebar" },
  { key: "colorSidebarFg",   label: "Sidebar Text",   section: "Sidebar" },
  { key: "colorSidebarMuted","label": "Sidebar Muted",section: "Sidebar" },
];

const LAYOUT_OPTIONS: { value: LayoutMode; label: string; desc: string }[] = [
  {
    value: "sidebar",
    label: "Sidebar",
    desc: "Fixed left sidebar with labels",
  },
  {
    value: "compact",
    label: "Compact",
    desc: "Icon-only narrow sidebar",
  },
  {
    value: "topnav",
    label: "Top Nav",
    desc: "Horizontal navigation bar",
  },
];

function LayoutIcon({ mode, active }: { mode: LayoutMode; active: boolean }) {
  const stroke = active ? "var(--color-accent)" : "var(--color-border)";
  const fill   = active ? "color-mix(in srgb, var(--color-accent) 12%, transparent)" : "var(--color-surface)";
  const bar    = active ? "var(--color-accent)" : "var(--color-muted)";
  return (
    <svg viewBox="0 0 52 36" className="w-full h-full" fill="none">
      <rect x="0.5" y="0.5" width="51" height="35" rx="3" fill={fill} stroke={stroke} strokeWidth="1"/>
      {mode === "sidebar" && (
        <>
          <rect x="0.5" y="0.5" width="13" height="35" rx="3" fill={active ? "color-mix(in srgb, var(--color-accent) 20%, var(--color-brand))" : "var(--color-brand)"} />
          <rect x="16" y="7" width="30" height="3" rx="1.5" fill={bar} opacity="0.6"/>
          <rect x="16" y="13" width="24" height="2.5" rx="1.25" fill={bar} opacity="0.3"/>
          <rect x="16" y="19" width="26" height="2.5" rx="1.25" fill={bar} opacity="0.3"/>
          <rect x="16" y="25" width="20" height="2.5" rx="1.25" fill={bar} opacity="0.3"/>
        </>
      )}
      {mode === "compact" && (
        <>
          <rect x="0.5" y="0.5" width="7" height="35" rx="3" fill={active ? "color-mix(in srgb, var(--color-accent) 20%, var(--color-brand))" : "var(--color-brand)"} />
          <rect x="11" y="7" width="34" height="3" rx="1.5" fill={bar} opacity="0.6"/>
          <rect x="11" y="13" width="26" height="2.5" rx="1.25" fill={bar} opacity="0.3"/>
          <rect x="11" y="19" width="28" height="2.5" rx="1.25" fill={bar} opacity="0.3"/>
          <rect x="11" y="25" width="22" height="2.5" rx="1.25" fill={bar} opacity="0.3"/>
        </>
      )}
      {mode === "topnav" && (
        <>
          <rect x="0.5" y="0.5" width="51" height="9" rx="3" fill={active ? "color-mix(in srgb, var(--color-accent) 20%, var(--color-brand))" : "var(--color-brand)"} />
          <rect x="5"  y="13" width="42" height="3" rx="1.5" fill={bar} opacity="0.6"/>
          <rect x="5"  y="19" width="34" height="2.5" rx="1.25" fill={bar} opacity="0.3"/>
          <rect x="5"  y="25" width="38" height="2.5" rx="1.25" fill={bar} opacity="0.3"/>
        </>
      )}
    </svg>
  );
}

export function ThemeEditor() {
  const { theme, nicheId, darkMode, setTheme, resetTheme, switchNiche, toggleDarkMode } = useTheme();
  const [tab, setTab] = React.useState<EditorTab>("colors");

  const grouped = React.useMemo(() => {
    const map: Record<string, typeof COLOR_FIELDS> = {};
    COLOR_FIELDS.forEach(f => { (map[f.section] ??= []).push(f); });
    return map;
  }, []);

  return (
    <div className="flex flex-col">
      {/* Tabs */}
      <div className="flex border-b border-[var(--color-border)]">
        {(["colors", "layout", "fonts"] as EditorTab[]).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={[
              "px-5 py-3 text-xs font-semibold uppercase tracking-wider transition-colors",
              tab === t
                ? "border-b-2 border-[var(--color-accent)] text-[var(--color-accent)] -mb-px"
                : "text-[var(--color-muted)] hover:text-[var(--color-fg)]",
            ].join(" ")}
          >
            {t === "colors" ? "Colors" : t === "layout" ? "Layout" : "Fonts"}
          </button>
        ))}
      </div>

      {/* Colors tab */}
      {tab === "colors" && (
        <div className="p-5 flex flex-col gap-5">
          {/* Preset + mode row */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">Preset</label>
            <div className="flex items-center gap-2 flex-wrap">
              <select
                value={nicheId}
                onChange={e => switchNiche(e.target.value)}
                className="flex-1 min-w-[130px] rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm text-[var(--color-fg)] outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
              >
                {Object.keys(THEME_PRESETS).map(id => (
                  <option key={id} value={id}>{id.charAt(0).toUpperCase() + id.slice(1)}</option>
                ))}
              </select>
              <button
                onClick={toggleDarkMode}
                className="flex items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm text-[var(--color-fg)] hover:bg-[var(--color-hover)] transition-colors whitespace-nowrap shrink-0"
              >
                {darkMode ? "☀ Light" : "☾ Dark"}
              </button>
              <button
                onClick={resetTheme}
                className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0"
                style={{
                  border: "1px solid rgba(239,68,68,0.35)",
                  background: "rgba(239,68,68,0.08)",
                  color: "#ef4444",
                }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "rgba(239,68,68,0.14)"; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "rgba(239,68,68,0.08)"; }}
              >
                ↺ Reset
              </button>
            </div>
          </div>

          {/* Color sections */}
          {Object.entries(grouped).map(([section, fields]) => (
            <div key={section}>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-muted)] mb-2.5">{section}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {fields.map(({ key, label }) => {
                  const val = theme[key] as string;
                  const isHex = val.startsWith("#");
                  return (
                    <div key={key} className="flex items-center gap-2.5 p-2.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)]">
                      <input
                        type="color"
                        value={isHex ? val : "#888888"}
                        onChange={e => setTheme({ [key]: e.target.value })}
                        className="h-8 w-8 shrink-0 cursor-pointer rounded-md border border-[var(--color-border)] bg-transparent p-0.5"
                      />
                      <div className="flex flex-col flex-1 min-w-0">
                        <span className="text-[11px] text-[var(--color-muted)] leading-none mb-1">{label}</span>
                        <input
                          type="text"
                          value={val}
                          onChange={e => setTheme({ [key]: e.target.value })}
                          className="rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-1 text-xs font-mono text-[var(--color-fg)] outline-none focus:ring-1 focus:ring-[var(--color-accent)] w-full"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Layout tab */}
      {tab === "layout" && (
        <div className="p-5 flex flex-col gap-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">Portal Layout</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {LAYOUT_OPTIONS.map(opt => {
              const active = (theme.layoutMode ?? "sidebar") === opt.value;
              return (
                <button
                  key={opt.value}
                  onClick={() => setTheme({ layoutMode: opt.value })}
                  className={[
                    "flex flex-col items-center gap-2.5 rounded-xl border-2 p-3 transition-all text-left",
                    active
                      ? "border-[var(--color-accent)] bg-[color-mix(in_srgb,var(--color-accent)_8%,transparent)]"
                      : "border-[var(--color-border)] hover:border-[var(--color-accent)]/50 bg-[var(--color-surface)]",
                  ].join(" ")}
                >
                  <div className="w-full aspect-[52/36]">
                    <LayoutIcon mode={opt.value} active={active} />
                  </div>
                  <div>
                    <p className={`text-xs font-semibold ${active ? "text-[var(--color-accent)]" : "text-[var(--color-fg)]"}`}>
                      {opt.label}
                    </p>
                    <p className="text-[10px] text-[var(--color-muted)] mt-0.5">{opt.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Fonts tab */}
      {tab === "fonts" && (
        <div className="p-5 flex flex-col gap-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">Typography</p>
          <div className="flex flex-col gap-2">
            {(Object.keys(FONTS) as FontKey[]).map(key => {
              const def    = FONTS[key]!;
              const active = (theme.fontFamily ?? "inter") === key;
              return (
                <button
                  key={key}
                  onClick={() => setTheme({ fontFamily: key })}
                  className={[
                    "flex items-center justify-between rounded-xl border-2 px-4 py-3 transition-all",
                    active
                      ? "border-[var(--color-accent)] bg-[color-mix(in_srgb,var(--color-accent)_8%,transparent)]"
                      : "border-[var(--color-border)] hover:border-[var(--color-accent)]/50 bg-[var(--color-surface)]",
                  ].join(" ")}
                >
                  <div className="flex flex-col gap-0.5 text-left">
                    <span className={`text-xs font-semibold ${active ? "text-[var(--color-accent)]" : "text-[var(--color-fg)]"}`}>
                      {def.label}
                    </span>
                    <span
                      className="text-sm text-[var(--color-muted)]"
                      style={{ fontFamily: def.stack }}
                    >
                      The quick brown fox jumps
                    </span>
                  </div>
                  {active && (
                    <span className="text-xs font-bold text-[var(--color-accent)] ml-3">✓</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}