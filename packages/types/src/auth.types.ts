// ─── Roles ────────────────────────────────────────────────────────────────────

export type UserRole =
  | "SUPER_ADMIN"   // platform owner (you) — above all tenants
  | "ADMIN"         // tenant-level admin
  | "MANAGER"       // mid-level role
  | "STAFF"         // operational role
  | "CLIENT"        // end-user / customer
  | string;         // custom roles per niche

// ─── User ─────────────────────────────────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  tenantId: string;
  nicheId: NicheId;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// ─── Session ──────────────────────────────────────────────────────────────────

export interface AuthSession {
  userId: string;
  email: string;
  role: UserRole;
  firstName: string;
  lastName: string;
  tenantId: string;
  nicheId: NicheId;
  accessToken: string;
  refreshToken: string;
}

// ─── Auth API shapes ──────────────────────────────────────────────────────────

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role?: UserRole;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: Pick<User, "id" | "email" | "firstName" | "lastName" | "role" | "tenantId" | "nicheId" | "isActive" | "createdAt" | "updatedAt">;
}

export interface JwtPayload {
  sub: string;
  email: string;
  role: UserRole;
  tenantId: string;
  nicheId: NicheId;
  iat?: number;
  exp?: number;
}

// ─── Niche IDs ────────────────────────────────────────────────────────────────

export type NicheId =
  | "fintech"
  | "healthcare"
  | "voice-agent"
  | "real-estate"
  | "ecommerce"
  | "hr"
  | "education"
  | "legal"
  | "agency"
  | "logistics";