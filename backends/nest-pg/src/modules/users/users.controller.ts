import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { ApiTags, ApiBearerAuth } from "@nestjs/swagger";
import { UsersService } from "./users.service";
import { CreateUserDto, UpdateUserDto } from "./dto/user.dto";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { Roles } from "../../common/decorators/roles.decorator";
import { CurrentUser } from "../../common/decorators/current-user.decorator";

const ADMIN_ROLES = ["SUPER_ADMIN", "ADMIN"];

@ApiTags("users")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller("users")
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Roles("SUPER_ADMIN", "ADMIN")
  @Post()
  create(@Body() dto: CreateUserDto) {
    return this.usersService.create(dto);
  }

  @Roles("SUPER_ADMIN", "ADMIN")
  @Get()
  findAll(
    @Query("tenantId") tenantId?: string,
    @Query("nicheId") nicheId?: string
  ) {
    return this.usersService.findAll(tenantId, nicheId);
  }

  // Allow self-access or admin
  @Get(":id")
  findOne(
    @Param("id") id: string,
    @CurrentUser() user: { sub: string; role: string; isSuperAdmin?: boolean }
  ) {
    const isSelf = user.sub === id;
    const isAdmin = user.isSuperAdmin || ADMIN_ROLES.includes(user.role);
    if (!isSelf && !isAdmin) throw new ForbiddenException("Access denied");
    return this.usersService.findOne(id);
  }

  // Allow self-update or admin
  @Patch(":id")
  update(
    @Param("id") id: string,
    @Body() dto: UpdateUserDto,
    @CurrentUser() user: { sub: string; role: string; isSuperAdmin?: boolean }
  ) {
    const isSelf = user.sub === id;
    const isAdmin = user.isSuperAdmin || ADMIN_ROLES.includes(user.role);
    if (!isSelf && !isAdmin) throw new ForbiddenException("Cannot update another user's profile");
    return this.usersService.update(id, dto);
  }

  @Roles("SUPER_ADMIN")
  @Delete(":id")
  @HttpCode(204)
  async remove(@Param("id") id: string) {
    await this.usersService.remove(id);
  }
}