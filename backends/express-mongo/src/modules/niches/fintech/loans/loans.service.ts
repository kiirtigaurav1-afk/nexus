import { Loan, ILoan } from "../../../../database/models/loan.model";
import { Draw } from "../../../../database/models/draw.model";
import { NotFoundError, ForbiddenError, AppError } from "../../../../shared/errors/app-error";
import { HTTP } from "../../../../shared/constants/http-status";

export interface CreateLoanPayload {
  amount: number;
  purpose: string;
  interestRate?: number;
  termMonths?: number;
  borrowerUserId?: string;
}

const VALID_LOAN_STATUSES = ["PENDING", "APPROVED", "FUNDED", "CLOSED", "REJECTED"] as const;

class LoansService {
  create(payload: CreateLoanPayload, userId: string, tenantId: string) {
    return Loan.create({
      tenantId,
      borrowerUserId: payload.borrowerUserId ?? userId,
      amount: payload.amount,
      purpose: payload.purpose,
      interestRate: payload.interestRate,
      termMonths: payload.termMonths,
    });
  }

  async findAll(tenantId: string, userId: string, role: string) {
    const filter: Record<string, unknown> = { tenantId };
    if (role === "CLIENT") filter.borrowerUserId = userId;
    const loans = await Loan.find(filter).sort({ createdAt: -1 }).lean();
    if (loans.length === 0) return loans;

    const loanIds = loans.map(l => String(l._id));
    const draws   = await Draw.find({ loanId: { $in: loanIds } }).lean();
    const byLoan  = new Map<string, typeof draws>();
    for (const d of draws) {
      const arr = byLoan.get(d.loanId) ?? [];
      arr.push({ ...d, id: String((d as any)._id) });
      byLoan.set(d.loanId, arr);
    }
    return loans.map(l => ({
      ...l,
      id:    String(l._id),
      draws: byLoan.get(String(l._id)) ?? [],
    }));
  }

  async findOne(id: string, userId: string, role: string) {
    const loan = await Loan.findById(id).lean();
    if (!loan) throw new NotFoundError("Loan");
    if (role === "CLIENT" && loan.borrowerUserId !== userId) throw new ForbiddenError();
    const draws = await Draw.find({ loanId: id }).lean();
    return { ...loan, id: String((loan as any)._id), draws };
  }

  async updateStatus(id: string, status: string, notes?: string): Promise<ILoan> {
    if (!(VALID_LOAN_STATUSES as readonly string[]).includes(status)) {
      throw new AppError(
        `Invalid status. Valid values: ${VALID_LOAN_STATUSES.join(", ")}`,
        HTTP.BAD_REQUEST
      );
    }
    const update: Record<string, unknown> = { status };
    if (notes !== undefined) update.notes = notes;
    if (status === "APPROVED") update.approvedAt = new Date();
    if (status === "FUNDED") update.fundedAt = new Date();
    if (status === "CLOSED") update.closedAt = new Date();

    const loan = await Loan.findByIdAndUpdate(id, { $set: update }, { new: true });
    if (!loan) throw new NotFoundError("Loan");
    return loan;
  }
}

export const loansService = new LoansService();