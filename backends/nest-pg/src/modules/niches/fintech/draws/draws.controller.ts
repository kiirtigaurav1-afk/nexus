import { Body, Controller, Get, HttpCode, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { ApiTags, ApiBearerAuth } from "@nestjs/swagger";
import { FintechDrawsService } from "./draws.service";
import { JwtAuthGuard } from "../../../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../../../common/guards/roles.guard";
import { Roles } from "../../../../common/decorators/roles.decorator";
import { CurrentUser } from "../../../../common/decorators/current-user.decorator";

@ApiTags("fintech/draws")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller("fintech/draws")
export class FintechDrawsController {
  constructor(private readonly drawsService: FintechDrawsService) {}

  // POST /fintech/draws — matches frontend apiFetch("/fintech/draws", { method: "POST" })
  @Post()
  @HttpCode(201)
  request(
    @Body() body: { loanId: string; amount: number },
    @CurrentUser() user: { sub: string; tenantId: string }
  ) {
    return this.drawsService.request(body.loanId, body.amount, user.sub, user.tenantId);
  }

  @Get("loan/:loanId")
  findByLoan(
    @Param("loanId") loanId: string,
    @CurrentUser() user: { sub: string; role: string }
  ) {
    return this.drawsService.findByLoan(loanId, user.sub, user.role);
  }

  @Roles("SUPER_ADMIN", "ADMIN", "OFFICER")
  @Patch(":id/status")
  updateStatus(@Param("id") id: string, @Body() body: { status: string }) {
    return this.drawsService.updateStatus(id, body.status);
  }
}