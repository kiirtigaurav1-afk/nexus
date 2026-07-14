import { Draw, IDraw } from "../../../../database/models/draw.model";
import { Loan } from "../../../../database/models/loan.model";
import { NotFoundError, ForbiddenError, AppError } from "../../../../shared/errors/app-error";
import { HTTP } from "../../../../shared/constants/http-status";

const VALID_DRAW_STATUSES = ["PENDING", "APPROVED", "FUNDED"] as const;

class DrawsService {
  async requestDraw(loanId: string, amount: number, userId: string, tenantId: string): Promise<IDraw> {
    const loan = await Loan.findById(loanId);
    if (!loan) throw new NotFoundError("Loan");
    // Must own the loan AND belong to the same tenant
    if (loan.borrowerUserId !== userId || loan.tenantId !== tenantId) {
      throw new ForbiddenError();
    }
    if (loan.status !== "FUNDED") {
      throw new AppError("Draws can only be requested on funded loans", HTTP.BAD_REQUEST);
    }
    return Draw.create({ loanId, tenantId, amount });
  }

  async findByLoan(loanId: string, userId?: string, role?: string) {
    if (role === "CLIENT" && userId) {
      const loan = await Loan.findById(loanId);
      if (!loan) throw new NotFoundError("Loan");
      if (loan.borrowerUserId !== userId) throw new ForbiddenError();
    }
    return Draw.find({ loanId }).sort({ requestedAt: -1 });
  }

  async updateStatus(id: string, status: string): Promise<IDraw> {
    if (!(VALID_DRAW_STATUSES as readonly string[]).includes(status)) {
      throw new AppError(
        `Invalid status. Valid values: ${VALID_DRAW_STATUSES.join(", ")}`,
        HTTP.BAD_REQUEST
      );
    }
    const update: Record<string, unknown> = { status };
    if (status === "APPROVED") update.approvedAt = new Date();
    if (status === "FUNDED") update.fundedAt = new Date();

    const draw = await Draw.findByIdAndUpdate(id, { $set: update }, { new: true });
    if (!draw) throw new NotFoundError("Draw");
    return draw;
  }
}

export const drawsService = new DrawsService();