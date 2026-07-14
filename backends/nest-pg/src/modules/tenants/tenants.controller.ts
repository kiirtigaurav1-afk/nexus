import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { ApiTags, ApiBearerAuth } from "@nestjs/swagger";
import { TenantsService } from "./tenants.service";
import { CreateTenantDto, UpdateTenantDto, UpdateTenantThemeDto } from "./dto/tenant.dto";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { Roles } from "../../common/decorators/roles.decorator";

@ApiTags("tenants")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller("tenants")
export class TenantsController {
  constructor(private readonly tenantsService: TenantsService) {}

  @Roles("SUPER_ADMIN")
  @Post()
  create(@Body() dto: CreateTenantDto) {
    return this.tenantsService.create(dto);
  }

  @Roles("SUPER_ADMIN", "ADMIN")
  @Get()
  findAll(@Query("nicheId") nicheId?: string) {
    return this.tenantsService.findAll(nicheId);
  }

  // Tenants are internal config — admins only, not clients
  @Roles("SUPER_ADMIN", "ADMIN")
  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.tenantsService.findOne(id);
  }

  @Roles("SUPER_ADMIN", "ADMIN")
  @Patch(":id")
  update(@Param("id") id: string, @Body() dto: UpdateTenantDto) {
    return this.tenantsService.update(id, dto);
  }

  @Roles("SUPER_ADMIN", "ADMIN")
  @Patch(":id/theme")
  updateTheme(@Param("id") id: string, @Body() dto: UpdateTenantThemeDto) {
    return this.tenantsService.updateTheme(id, dto);
  }

  @Roles("SUPER_ADMIN")
  @Delete(":id")
  @HttpCode(204)
  async remove(@Param("id") id: string) {
    await this.tenantsService.remove(id);
  }
}