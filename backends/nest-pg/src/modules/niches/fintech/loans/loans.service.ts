import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from "@nestjs/common";
import { PrismaService } from "../../../../database/prisma.service";
import { CreateLoanDto, UpdateLoanStatusDto } from "../dto/loan.dto";

const VALID_LOAN_STATUSES = ["PENDING", "APPROVED", "FUNDED", "CLOSED", "REJECTED"] as const;

@Injectable()
export class FintechLoansService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateLoanDto, userId: string, tenantId: string) {
    return this.prisma.fintechLoan.create({
      data: {
        tenantId,
        borrowerUserId: dto.borrowerUserId ?? userId,
        amount: dto.amount,
        purpose: dto.purpose,
        interestRate: dto.interestRate,
        termMonths: dto.termMonths,
      },
    });
  }

  findAll(tenantId: string, userId?: string, role?: string) {
    const isRestricted = role === "CLIENT";
    return this.prisma.fintechLoan.findMany({
      where: {
        tenantId,
        ...(isRestricted && { borrowerUserId: userId }),
      },
      include: { draws: true },
      orderBy: { createdAt: "desc" },
    });
  }

  async findOne(id: string, userId?: string, role?: string) {
    const loan = await this.prisma.fintechLoan.findUnique({
      where: { id },
      include: { draws: true },
    });
    if (!loan) throw new NotFoundException("Loan not found");
    if (role === "CLIENT" && loan.borrowerUserId !== userId) {
      throw new ForbiddenException("Access denied");
    }
    return loan;
  }

  async updateStatus(id: string, dto: UpdateLoanStatusDto) {
    if (!(VALID_LOAN_STATUSES as readonly string[]).includes(dto.status)) {
      throw new BadRequestException(
        `Invalid status. Valid values: ${VALID_LOAN_STATUSES.join(", ")}`
      );
    }
    const loan = await this.findOne(id);
    const data: Record<string, unknown> = { status: dto.status };
    if (dto.notes !== undefined) data.notes = dto.notes;
    if (dto.status === "APPROVED") data.approvedAt = new Date();
    if (dto.status === "FUNDED") data.fundedAt = new Date();
    if (dto.status === "CLOSED") data.closedAt = new Date();
    return this.prisma.fintechLoan.update({ where: { id: loan.id }, data });
  }
}