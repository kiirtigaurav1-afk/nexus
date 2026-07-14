import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from "@nestjs/common";
import { PrismaService } from "../../../../database/prisma.service";

const VALID_DRAW_STATUSES = ["PENDING", "APPROVED", "FUNDED"] as const;

@Injectable()
export class FintechDrawsService {
  constructor(private readonly prisma: PrismaService) {}

  async request(loanId: string, amount: number, userId: string, tenantId: string) {
    const loan = await this.prisma.fintechLoan.findUnique({ where: { id: loanId } });
    if (!loan) throw new NotFoundException("Loan not found");
    // Must own the loan AND belong to the same tenant
    if (loan.borrowerUserId !== userId || loan.tenantId !== tenantId) {
      throw new ForbiddenException("Access denied");
    }
    if (loan.status !== "FUNDED") {
      throw new BadRequestException("Draws can only be requested on funded loans");
    }
    return this.prisma.fintechDraw.create({ data: { loanId, tenantId, amount } });
  }

  async findByLoan(loanId: string, userId: string, role: string) {
    if (role === "CLIENT") {
      const loan = await this.prisma.fintechLoan.findUnique({ where: { id: loanId } });
      if (!loan) throw new NotFoundException("Loan not found");
      if (loan.borrowerUserId !== userId) throw new ForbiddenException("Access denied");
    }
    return this.prisma.fintechDraw.findMany({
      where: { loanId },
      orderBy: { requestedAt: "desc" },
    });
  }

  async updateStatus(id: string, status: string) {
    if (!(VALID_DRAW_STATUSES as readonly string[]).includes(status)) {
      throw new BadRequestException(`Invalid status. Valid values: ${VALID_DRAW_STATUSES.join(", ")}`);
    }
    const draw = await this.prisma.fintechDraw.findUnique({ where: { id } });
    if (!draw) throw new NotFoundException("Draw not found");
    const data: Record<string, unknown> = { status };
    if (status === "APPROVED") data.approvedAt = new Date();
    if (status === "FUNDED") data.fundedAt = new Date();
    return this.prisma.fintechDraw.update({ where: { id }, data });
  }
}