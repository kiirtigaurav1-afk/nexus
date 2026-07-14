"use client";

import * as React from "react";
import {
  Search,
  ArrowUp,
  ArrowDown,
  ChevronsUpDown,
  ChevronLeft,
  ChevronRight,
  X,
  AlertCircle,
  Inbox,
} from "lucide-react";

// ─── Public types ─────────────────────────────────────────────────────────────

export interface Column<T> {
  key: string;
  header: React.ReactNode;
  cell: (row: T) => React.ReactNode;
  sortKey?: string;
  width?: string | number;
  align?: "left" | "center" | "right";
}

export interface QueryParams {
  search?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  cursor?: string | null;
  limit?: number;
}

export interface TablePage<T> {
  data: T[];
  pagination: {
    hasMore: boolean;
    nextCursor: string | null;
    total: number;
  };
}

// ─── Internal types ───────────────────────────────────────────────────────────

interface SortState { key: string; dir: "asc" | "desc"; }

interface ServerState<T> {
  rows: T[];
  total: number;
  hasMore: boolean;
  nextCursor: string | null;
  loading: boolean;
  error: string | null;
}

// ─── Props ────────────────────────────────────────────────────────────────────

interface CommonProps<T> {
  columns: Column<T>[];
  keyExtractor: (row: T) => string;
  searchable?: boolean;
  searchPlaceholder?: string;
  pageSize?: number;
  pageSizeOptions?: number[];
  defaultSort?: { key: string; dir: "asc" | "desc" };
  emptyState?: React.ReactNode;
  className?: string;
  onRowClick?: (row: T) => void;
  toolbar?: React.ReactNode;
  showIndex?: boolean;
}

interface ServerProps<T> extends CommonProps<T> {
  fetchFn: (params: QueryParams) => Promise<TablePage<T>>;
  data?: never;
  loading?: never;
}

interface StaticProps<T> extends CommonProps<T> {
  data: T[];
  loading?: boolean;
  fetchFn?: never;
}

export type DataTableProps<T> = ServerProps<T> | StaticProps<T>;

// ─── Local helpers ────────────────────────────────────────────────────────────

function localFilter<T>(rows: T[], q: string): T[] {
  if (!q.trim()) return rows;
  const lower = q.toLowerCase();
  return rows.filter((row) =>
    Object.values(row as Record<string, unknown>).some((v) =>
      String(v ?? "").toLowerCase().includes(lower),
    ),
  );
}

function localSort<T>(rows: T[], sort: SortState | null, cols: Column<T>[]): T[] {
  if (!sort) return rows;
  const col  = cols.find((c) => c.key === sort.key);
  const field = (col?.sortKey ?? sort.key) as keyof T;
  return [...rows].sort((a, b) => {
    const cmp = String(a[field] ?? "").localeCompare(String(b[field] ?? ""), undefined, { numeric: true });
    return sort.dir === "asc" ? cmp : -cmp;
  });
}

function getPageNumbers(current: number, total: number): (number | "...")[] {
  if (total <= 0) return [];
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  if (current <= 4)         return [1, 2, 3, 4, 5, "...", total];
  if (current >= total - 3) return [1, "...", total - 4, total - 3, total - 2, total - 1, total];
  return [1, "...", current - 1, current, current + 1, "...", total];
}

// ─── Shared border token ──────────────────────────────────────────────────────
// All table borders use this — softer than raw --color-border at full opacity.
const ROW_BORDER   = "1px solid color-mix(in srgb, var(--color-border) 45%, transparent)";
const DIVIDER      = "1px solid color-mix(in srgb, var(--color-border) 55%, transparent)";
const HEADER_BORDER = "1px solid color-mix(in srgb, var(--color-border) 65%, transparent)";

// ─── Skeleton ────────────────────────────────────────────────────────────────

function SkeletonRow({ cols, index }: { cols: number; index: number }) {
  const widths = ["48%", "32%", "56%", "38%", "28%", "44%"];
  return (
    <tr style={{ borderBottom: ROW_BORDER }}>
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="px-5 py-[15px]">
          <div
            className="h-[13px] rounded-md animate-pulse"
            style={{
              background: "color-mix(in srgb, var(--color-border) 60%, transparent)",
              width: widths[(i + index) % widths.length],
              animationDelay: `${index * 60}ms`,
            }}
          />
        </td>
      ))}
    </tr>
  );
}

// ─── Sort icon ────────────────────────────────────────────────────────────────

function SortIcon({ state }: { state: "none" | "asc" | "desc" }) {
  if (state === "asc")  return <ArrowUp   size={11} style={{ color: "var(--color-accent)", flexShrink: 0 }} strokeWidth={2.5} />;
  if (state === "desc") return <ArrowDown size={11} style={{ color: "var(--color-accent)", flexShrink: 0 }} strokeWidth={2.5} />;
  return <ChevronsUpDown size={11} style={{ color: "var(--color-muted)", opacity: 0.35, flexShrink: 0 }} strokeWidth={2} />;
}

// ─── Page number button ───────────────────────────────────────────────────────

function PageBtn({
  page, current, accessible, loading, onClick,
}: {
  page: number; current: number; accessible: boolean; loading: boolean;
  onClick: (p: number) => void;
}) {
  const isActive = page === current;
  const [hovered, setHovered] = React.useState(false);

  return (
    <button
      onClick={() => onClick(page)}
      disabled={loading || !accessible}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="inline-flex items-center justify-center rounded-lg text-[13px] font-medium select-none transition-all"
      style={{
        height: 30,
        minWidth: 30,
        padding: "0 6px",
        fontVariantNumeric: "tabular-nums",
        cursor: (!accessible || loading) ? "not-allowed" : "pointer",
        border: isActive
          ? "1px solid var(--color-accent)"
          : `1px solid color-mix(in srgb, var(--color-border) 60%, transparent)`,
        background: isActive
          ? "var(--color-accent)"
          : hovered && accessible
          ? "var(--color-hover)"
          : "transparent",
        color: isActive
          ? "var(--color-accent-fg)"
          : hovered && accessible
          ? "var(--color-fg)"
          : !accessible
          ? "var(--color-muted)"
          : "var(--color-fg)",
        opacity: !accessible && !isActive ? 0.35 : 1,
        fontWeight: isActive ? 600 : 500,
      }}
    >
      {page}
    </button>
  );
}

// ─── Nav button (Prev / Next) ─────────────────────────────────────────────────

function NavBtn({
  onClick, disabled, icon,
}: {
  onClick: () => void; disabled: boolean; icon: React.ReactNode;
}) {
  const [hovered, setHovered] = React.useState(false);
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="inline-flex items-center justify-center rounded-lg transition-all select-none disabled:pointer-events-none disabled:opacity-30"
      style={{
        height: 30,
        width: 30,
        border: `1px solid color-mix(in srgb, var(--color-border) 60%, transparent)`,
        background: hovered ? "var(--color-hover)" : "transparent",
        color: hovered ? "var(--color-fg)" : "var(--color-muted)",
      }}
    >
      {icon}
    </button>
  );
}

// ─── DataTable ────────────────────────────────────────────────────────────────

export function DataTable<T>({
  columns,
  keyExtractor,
  fetchFn,
  data: staticData,
  loading: staticLoading = false,
  searchable = true,
  searchPlaceholder = "Search…",
  pageSize = 20,
  pageSizeOptions = [10, 20, 50],
  defaultSort,
  emptyState,
  className,
  onRowClick,
  toolbar,
  showIndex = false,
}: DataTableProps<T>) {

  // ── Search ──
  const [search,    setSearch]    = React.useState("");
  const [debounced, setDebounced] = React.useState("");
  React.useEffect(() => {
    const t = setTimeout(() => setDebounced(search), 280);
    return () => clearTimeout(t);
  }, [search]);

  // ── Sort ──
  const [sort, setSort] = React.useState<SortState | null>(
    defaultSort ? { key: defaultSort.key, dir: defaultSort.dir } : null,
  );

  // ── Page size ──
  const [currentPageSize, setCurrentPageSize] = React.useState(pageSize);

  // ── Cursor stack ──
  const [cursorStack, setCursorStack] = React.useState<Array<string | null>>([null]);
  const [pageIdx, setPageIdx]         = React.useState(0);
  const currentCursor = cursorStack[pageIdx] ?? null;

  // ── Server state ──
  const [srv, setSrv] = React.useState<ServerState<T>>({
    rows: [], total: 0, hasMore: false, nextCursor: null,
    loading: !!fetchFn, error: null,
  });

  // ── Fetch ──
  React.useEffect(() => {
    if (!fetchFn) return;
    let dead = false;
    setSrv((s) => ({ ...s, loading: true, error: null }));
    const sortCol   = sort ? columns.find((c) => c.key === sort.key) : null;
    const sortField = sortCol?.sortKey ?? sort?.key;
    fetchFn({
      search:    debounced   || undefined,
      sortBy:    sortField   || undefined,
      sortOrder: sort?.dir   || undefined,
      cursor:    currentCursor,
      limit:     currentPageSize,
    })
      .then((res) => {
        if (!dead) setSrv({
          rows: res.data, total: res.pagination.total,
          hasMore: res.pagination.hasMore, nextCursor: res.pagination.nextCursor,
          loading: false, error: null,
        });
      })
      .catch((err: Error) => {
        if (!dead) setSrv((s) => ({ ...s, loading: false, error: err?.message ?? "Failed to load" }));
      });
    return () => { dead = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchFn, debounced, sort?.key, sort?.dir, currentCursor, currentPageSize]);

  // ── Local mode ──
  const localRows = React.useMemo(() => {
    if (!staticData) return [];
    return localSort(localFilter(staticData, debounced), sort, columns);
  }, [staticData, debounced, sort, columns]);

  // ── Derived ──
  const isServer = !!fetchFn;
  const rows    = isServer ? srv.rows    : localRows;
  const loading = isServer ? srv.loading : staticLoading;
  const error   = isServer ? srv.error   : null;
  const total   = isServer ? srv.total   : localRows.length;
  const hasPrev = pageIdx > 0;
  const hasNext = isServer && srv.hasMore;
  const totalPages = isServer && total > 0 ? Math.ceil(total / currentPageSize) : 0;

  // ── Handlers ──
  const toggleSort = (col: Column<T>) => {
    if (!col.sortKey) return;
    const same = sort?.key === col.key;
    const next: SortState | null =
      !same            ? { key: col.key, dir: "asc"  } :
      sort!.dir === "asc" ? { key: col.key, dir: "desc" } : null;
    setSort(next);
    setCursorStack([null]);
    setPageIdx(0);
  };

  const onSearchChange = (v: string) => {
    setSearch(v);
    setCursorStack([null]);
    setPageIdx(0);
  };

  const handlePageSizeChange = (n: number) => {
    setCurrentPageSize(n);
    setCursorStack([null]);
    setPageIdx(0);
  };

  const goNext = () => {
    if (!srv.nextCursor) return;
    setCursorStack((p) => [...p.slice(0, pageIdx + 1), srv.nextCursor!]);
    setPageIdx((p) => p + 1);
  };

  const goPrev = () => { if (pageIdx > 0) setPageIdx((p) => p - 1); };

  const goToPage = (pageNum: number) => {
    const idx = pageNum - 1;
    if (idx === pageIdx) return;
    if (idx >= 0 && idx < cursorStack.length) {
      setPageIdx(idx);
    } else if (idx === cursorStack.length && srv.nextCursor) {
      goNext();
    }
  };

  const allCols = showIndex ? columns.length + 1 : columns.length;

  // ─── Render ──────────────────────────────────────────────────────────────────

  return (
    <div
      className={`flex flex-col rounded-xl overflow-hidden ${className ?? ""}`}
      style={{
        border:    DIVIDER,
        boxShadow: "0 1px 4px rgba(0,0,0,0.07)",
      }}
    >

      {/* ── Toolbar ── */}
      {(searchable || toolbar) && (
        <div
          className="flex flex-wrap items-center gap-3 px-4 py-3"
          style={{
            background:   "var(--color-surface)",
            borderBottom: DIVIDER,
          }}
        >
          {searchable && (
            <div className="relative flex-1 min-w-0" style={{ maxWidth: 300 }}>
              <Search
                size={13}
                className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: "var(--color-muted)" }}
              />
              <input
                type="text"
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full rounded-lg text-sm outline-none transition-all"
                style={{
                  height:       34,
                  paddingLeft:  "2.125rem",
                  paddingRight: search ? "2rem" : "0.75rem",
                  border:       `1px solid color-mix(in srgb, var(--color-border) 55%, transparent)`,
                  background:   "var(--color-bg)",
                  color:        "var(--color-fg)",
                }}
                onFocus={(e) => {
                  e.currentTarget.style.border      = "1px solid var(--color-accent)";
                  e.currentTarget.style.boxShadow   = "0 0 0 2px color-mix(in srgb, var(--color-accent) 12%, transparent)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.border      = `1px solid color-mix(in srgb, var(--color-border) 55%, transparent)`;
                  e.currentTarget.style.boxShadow   = "";
                }}
              />
              {search && (
                <button
                  onClick={() => onSearchChange("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-md transition-colors"
                  style={{ color: "var(--color-muted)" }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "var(--color-hover)"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = ""; }}
                >
                  <X size={11} />
                </button>
              )}
            </div>
          )}

          <div className="flex items-center gap-2.5 ml-auto">
            {!loading && !error && total > 0 && (
              <span className="text-[11px] tabular-nums" style={{ color: "var(--color-muted)" }}>
                {total.toLocaleString()} {total === 1 ? "result" : "results"}
              </span>
            )}
            {toolbar}
          </div>
        </div>
      )}

      {/* ── Table ── */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-full border-collapse text-sm">

          {/* Header */}
          <thead>
            <tr
              style={{
                background:   "color-mix(in srgb, var(--color-border) 12%, var(--color-surface))",
                borderBottom: HEADER_BORDER,
              }}
            >
              {showIndex && (
                <th className="px-5 py-3 text-left" style={{ width: 48, minWidth: 48 }}>
                  <span
                    className="text-[10px] font-semibold tracking-widest select-none"
                    style={{ color: "var(--color-muted)", opacity: 0.6, textTransform: "uppercase" }}
                  >
                    #
                  </span>
                </th>
              )}
              {columns.map((col) => {
                const sortable  = !!col.sortKey;
                const sortState = sort?.key === col.key ? sort!.dir : ("none" as const);
                const isActive  = sortState !== "none";

                return (
                  <th
                    key={col.key}
                    onClick={() => sortable && toggleSort(col)}
                    className="px-5 py-3 select-none whitespace-nowrap"
                    style={{
                      width:     col.width,
                      textAlign: col.align ?? "left",
                      cursor:    sortable ? "pointer" : "default",
                    }}
                    onMouseEnter={(e) => {
                      if (sortable) (e.currentTarget as HTMLElement).style.background = "color-mix(in srgb, var(--color-border) 20%, transparent)";
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLElement).style.background = "";
                    }}
                  >
                    <div
                      className={`inline-flex items-center gap-1.5 ${
                        col.align === "center" ? "justify-center" :
                        col.align === "right"  ? "justify-end ml-auto" : ""
                      }`}
                    >
                      <span
                        className="text-[10px] font-semibold tracking-widest"
                        style={{
                          color: isActive ? "var(--color-accent)" : "var(--color-muted)",
                          textTransform: "uppercase",
                          letterSpacing: "0.075em",
                          transition: "color 0.15s",
                        }}
                      >
                        {col.header}
                      </span>
                      {sortable && <SortIcon state={sortState} />}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>

          {/* Body */}
          <tbody>
            {loading ? (
              Array.from({ length: 7 }).map((_, i) => (
                <SkeletonRow key={i} cols={allCols} index={i} />
              ))
            ) : error ? (
              <tr>
                <td colSpan={allCols} className="px-6 py-16 text-center">
                  <div className="flex flex-col items-center gap-2.5">
                    <div
                      className="flex h-11 w-11 items-center justify-center rounded-full"
                      style={{ background: "color-mix(in srgb, #ef4444 10%, transparent)" }}
                    >
                      <AlertCircle size={20} style={{ color: "#ef4444" }} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold" style={{ color: "var(--color-fg)" }}>Failed to load</p>
                      <p className="mt-0.5 text-xs" style={{ color: "var(--color-muted)" }}>{error}</p>
                    </div>
                  </div>
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={allCols} className="px-6 py-20 text-center">
                  {emptyState ?? (
                    <div className="flex flex-col items-center gap-3">
                      <div
                        className="flex h-12 w-12 items-center justify-center rounded-xl"
                        style={{ background: "var(--color-hover)" }}
                      >
                        <Inbox size={20} style={{ color: "var(--color-muted)", opacity: 0.6 }} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold" style={{ color: "var(--color-fg)" }}>
                          {debounced ? "No results found" : "No records yet"}
                        </p>
                        {debounced ? (
                          <p className="mt-1 text-xs" style={{ color: "var(--color-muted)" }}>
                            No matches for <span className="font-medium">"{debounced}"</span>
                          </p>
                        ) : (
                          <p className="mt-1 text-xs" style={{ color: "var(--color-muted)" }}>
                            Add your first entry to get started
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </td>
              </tr>
            ) : (
              rows.map((row, i) => {
                const isClickable = !!onRowClick;
                return (
                  <tr
                    key={keyExtractor(row)}
                    onClick={() => onRowClick?.(row)}
                    className={isClickable ? "cursor-pointer" : ""}
                    style={{
                      background:   "var(--color-surface)",
                      borderBottom: ROW_BORDER,
                      transition:   "background 0.1s",
                      borderLeft:   isClickable ? "2px solid transparent" : undefined,
                    }}
                    onMouseEnter={(e) => {
                      const el = e.currentTarget as HTMLElement;
                      el.style.background = "color-mix(in srgb, var(--color-hover) 80%, transparent)";
                      if (isClickable) el.style.borderLeftColor = "var(--color-accent)";
                    }}
                    onMouseLeave={(e) => {
                      const el = e.currentTarget as HTMLElement;
                      el.style.background = "var(--color-surface)";
                      if (isClickable) el.style.borderLeftColor = "transparent";
                    }}
                  >
                    {showIndex && (
                      <td className="px-5 py-[15px]">
                        <span className="text-xs tabular-nums" style={{ color: "var(--color-muted)", opacity: 0.5 }}>
                          {pageIdx * currentPageSize + i + 1}
                        </span>
                      </td>
                    )}
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className="px-5 py-[15px]"
                        style={{
                          color:     "var(--color-fg)",
                          textAlign: col.align ?? "left",
                        }}
                      >
                        {col.cell(row)}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* ── Footer ── */}
      <div
        className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-3"
        style={{
          background:   "var(--color-surface)",
          borderTop:    DIVIDER,
        }}
      >
        {/* Left: rows selector + count */}
        <div className="flex items-center gap-3">
          {isServer && pageSizeOptions.length > 1 && (hasPrev || hasNext || totalPages > 1) && (
            <div className="flex items-center gap-1.5">
              <span className="text-[11px]" style={{ color: "var(--color-muted)" }}>Rows</span>
              <select
                value={currentPageSize}
                onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                className="rounded-lg text-[11px] font-medium outline-none cursor-pointer transition-colors"
                style={{
                  height:       28,
                  paddingLeft:  "8px",
                  paddingRight: "20px",
                  border:       `1px solid color-mix(in srgb, var(--color-border) 55%, transparent)`,
                  background:   "var(--color-bg)",
                  color:        "var(--color-fg)",
                  appearance:   "auto",
                }}
                onFocus={(e)  => { e.currentTarget.style.border = "1px solid var(--color-accent)"; }}
                onBlur={(e)   => { e.currentTarget.style.border = `1px solid color-mix(in srgb, var(--color-border) 55%, transparent)`; }}
              >
                {pageSizeOptions.map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
          )}

          <span className="text-[11px] tabular-nums" style={{ color: "var(--color-muted)" }}>
            {loading
              ? "Loading…"
              : isServer
              ? (rows.length > 0
                  ? `${pageIdx * currentPageSize + 1}–${pageIdx * currentPageSize + rows.length} of ${total.toLocaleString()}`
                  : `0 of ${total.toLocaleString()}`)
              : `${total.toLocaleString()} ${total === 1 ? "result" : "results"}`}
          </span>
        </div>

        {/* Right: page navigation */}
        {isServer && (hasPrev || hasNext || totalPages > 1) && (
          <div className="flex items-center gap-1">
            <NavBtn
              onClick={goPrev}
              disabled={!hasPrev || loading}
              icon={<ChevronLeft size={14} strokeWidth={2} />}
            />

            {totalPages > 1 && (
              <div className="flex items-center gap-1 mx-1">
                {getPageNumbers(pageIdx + 1, totalPages).map((p, i) =>
                  p === "..." ? (
                    <span
                      key={`ellipsis-${i}`}
                      className="inline-flex items-center justify-center text-xs"
                      style={{ width: 24, height: 30, color: "var(--color-muted)" }}
                    >
                      …
                    </span>
                  ) : (
                    <PageBtn
                      key={p}
                      page={p as number}
                      current={pageIdx + 1}
                      accessible={
                        (p as number) - 1 < cursorStack.length ||
                        ((p as number) - 1 === cursorStack.length && !!srv.nextCursor)
                      }
                      loading={loading}
                      onClick={goToPage}
                    />
                  )
                )}
              </div>
            )}

            <NavBtn
              onClick={goNext}
              disabled={!hasNext || loading}
              icon={<ChevronRight size={14} strokeWidth={2} />}
            />
          </div>
        )}
      </div>
    </div>
  );
}