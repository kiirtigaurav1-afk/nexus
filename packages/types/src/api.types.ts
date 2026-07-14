// ─── Standard API response wrappers ───────────────────────────────────────────

export interface ApiSuccess<T> {
  success: true;
  data: T;
  message?: string;
}

export interface ApiError {
  success: false;
  message: string;
  errors?: Record<string, string[]>;
  statusCode: number;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

// ─── Pagination ───────────────────────────────────────────────────────────────

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface PaginationQuery {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

// ─── Seeder ───────────────────────────────────────────────────────────────────

export interface DemoAccount {
  email: string;
  password: string;
  role: string;
  label: string;
  portalHref: string;
}

export interface SeedResponse {
  accounts: DemoAccount[];
  seededAt: string;
  niche: string;
}

// ─── Tenant ───────────────────────────────────────────────────────────────────

export interface Tenant {
  id: string;
  name: string;
  nicheId: string;
  slug: string;
  logoUrl?: string;
  primaryColor?: string;
  isActive: boolean;
  createdAt: string;
}

// ─── Health ───────────────────────────────────────────────────────────────────

export interface HealthResponse {
  status: "ok" | "error";
  uptime: number;
  timestamp: string;
  version: string;
  database: "connected" | "disconnected";
}