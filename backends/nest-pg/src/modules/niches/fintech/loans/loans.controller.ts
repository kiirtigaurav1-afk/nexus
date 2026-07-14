import { Body, Controller, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { ApiTags, ApiBearerAuth } from "@nestjs/swagger";
import { FintechLoansService } from "./loans.service";
import { CreateLoanDto, UpdateLoanStatusDto } from "../dto/loan.dto";
import { JwtAuthGuard } from "../../../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../../../common/guards/roles.guard";
import { Roles } from "../../../../common/decorators/roles.decorator";
import { CurrentUser } from "../../../../common/decorators/current-user.decorator";

@ApiTags("fintech/loans")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller("fintech/loans")
export class FintechLoansController {
  constructor(private readonly loansService: FintechLoansService) {}

  @Post()
  create(
    @Body() dto: CreateLoanDto,
    @CurrentUser() user: { sub: string; tenantId: string }
  ) {
    return this.loansService.create(dto, user.sub, user.tenantId);
  }

  @Get()
  findAll(@CurrentUser() user: { sub: string; tenantId: string; role: string }) {
    return this.loansService.findAll(user.tenantId, user.sub, user.role);
  }

  @Get(":id")
  findOne(
    @Param("id") id: string,
    @CurrentUser() user: { sub: string; role: string }
  ) {
    return this.loansService.findOne(id, user.sub, user.role);
  }

  // Only admins/officers can change loan status — clients cannot self-approve
  @Roles("SUPER_ADMIN", "ADMIN", "OFFICER")
  @Patch(":id/status")
  updateStatus(@Param("id") id: string, @Body() dto: UpdateLoanStatusDto) {
    return this.loansService.updateStatus(id, dto);
  }
}