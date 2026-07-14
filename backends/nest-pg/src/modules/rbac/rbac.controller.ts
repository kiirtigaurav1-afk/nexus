import { Body, Controller, Delete, Get, Param, Post, Query, UseGuards } from "@nestjs/common";
import { ApiTags, ApiBearerAuth } from "@nestjs/swagger";
import { RbacService, CreateRoleDto, AssignRoleDto } from "./rbac.service";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { Roles } from "../../common/decorators/roles.decorator";

@ApiTags("rbac")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller("rbac")
export class RbacController {
  constructor(private readonly rbacService: RbacService) {}

  @Roles("SUPER_ADMIN", "ADMIN")
  @Post("roles")
  createRole(@Body() dto: CreateRoleDto) {
    return this.rbacService.createRole(dto);
  }

  @Roles("SUPER_ADMIN", "ADMIN")
  @Get("roles")
  findRoles(
    @Query("nicheId") nicheId?: string,
    @Query("tenantId") tenantId?: string
  ) {
    return this.rbacService.findRoles(nicheId, tenantId);
  }

  @Get("permissions")
  findPermissions() {
    return this.rbacService.findPermissions();
  }

  @Roles("SUPER_ADMIN", "ADMIN")
  @Post("assign")
  assignRole(@Body() dto: AssignRoleDto) {
    return this.rbacService.assignRole(dto);
  }

  @Roles("SUPER_ADMIN", "ADMIN")
  @Delete("revoke/:userId/:roleId")
  revokeRole(@Param("userId") userId: string, @Param("roleId") roleId: string) {
    return this.rbacService.revokeRole(userId, roleId);
  }
}