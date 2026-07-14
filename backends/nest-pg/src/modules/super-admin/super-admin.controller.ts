import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { ApiTags, ApiBearerAuth } from "@nestjs/swagger";
import { SuperAdminService } from "./super-admin.service";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { Roles } from "../../common/decorators/roles.decorator";

@ApiTags("super-admin")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("SUPER_ADMIN")
@Controller("super-admin")
export class SuperAdminController {
  constructor(private readonly superAdminService: SuperAdminService) {}

  @Get("dashboard")
  getDashboard() {
    return this.superAdminService.getDashboard();
  }

  @Get("niches")
  getNicheList() {
    return this.superAdminService.getNicheList();
  }

  @Post("impersonate/:userId")
  impersonate(@Param("userId") userId: string) {
    return this.superAdminService.impersonate(userId);
  }

  @Post("tenants/:tenantId/theme")
  switchNicheTheme(
    @Param("tenantId") tenantId: string,
    @Body() body: { themeJson: Record<string, string> }
  ) {
    return this.superAdminService.switchNicheTheme(tenantId, body.themeJson);
  }
}