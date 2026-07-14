import type { NicheId, UserRole } from "./auth.types";

// ─── Niche Registry ───────────────────────────────────────────────────────────

export interface NicheConfig {
  id: NicheId;
  label: string;
  description: string;
  icon: string;           // emoji or icon name
  color: string;          // primary brand color hex
  accentColor: string;
  roles: NicheRoleConfig[];
  backendModule: string;  // NestJS module name
  devPort: number;        // local dev port for this niche's frontend
}

export interface NicheRoleConfig {
  role: UserRole;
  label: string;          // human-readable (e.g. "Borrower", "Doctor")
  portalPath: string;     // e.g. "/dashboard", "/portal"
  level: number;          // 1 = highest (admin), 4 = lowest (end user)
}

// ─── Fintech Niche ────────────────────────────────────────────────────────────

export interface FintechLoan {
  id: string;
  tenantId: string;
  borrowerId: string;
  brokerId?: string;
  amount: number;
  approvedAmount?: number;
  status: FintechLoanStatus;
  uwScore?: number;
  term: number;
  apr?: number;
  industry: string;
  revenue: number;
  createdAt: string;
  updatedAt: string;
}

export type FintechLoanStatus =
  | "DRAFT"
  | "SUBMITTED"
  | "PRE_QUALIFY"
  | "UNDER_REVIEW"
  | "DOCS_REQUESTED"
  | "APPROVED"
  | "FUNDED"
  | "DECLINED"
  | "CLOSED";

export interface FintechDraw {
  id: string;
  loanId: string;
  borrowerId: string;
  amount: number;
  bankAccountId: string;
  speed: "STANDARD" | "EXPRESS";
  expressFee: number;
  status: "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";
  createdAt: string;
}

export interface FintechRepayment {
  id: string;
  loanId: string;
  amount: number;
  principal: number;
  interest: number;
  remainingBalance: number;
  dueDate: string;
  paidDate?: string;
  status: "UPCOMING" | "SCHEDULED" | "PAID" | "OVERDUE";
}

// ─── Healthcare Niche ─────────────────────────────────────────────────────────

export interface HealthcareAppointment {
  id: string;
  tenantId: string;
  patientId: string;
  doctorId: string;
  scheduledAt: string;
  duration: number;
  status: "SCHEDULED" | "CONFIRMED" | "COMPLETED" | "CANCELLED" | "NO_SHOW";
  type: "IN_PERSON" | "VIDEO" | "PHONE";
  notes?: string;
}

// ─── Voice Agent Niche ────────────────────────────────────────────────────────

export interface VoiceAgent {
  id: string;
  tenantId: string;
  name: string;
  voice: string;
  systemPrompt: string;
  phoneNumber?: string;
  isActive: boolean;
  totalCalls: number;
  avgDuration: number;
  createdAt: string;
}

export interface VoiceCall {
  id: string;
  agentId: string;
  callerNumber: string;
  duration: number;
  status: "ACTIVE" | "COMPLETED" | "FAILED" | "VOICEMAIL";
  transcript?: string;
  sentiment?: "POSITIVE" | "NEUTRAL" | "NEGATIVE";
  createdAt: string;
}