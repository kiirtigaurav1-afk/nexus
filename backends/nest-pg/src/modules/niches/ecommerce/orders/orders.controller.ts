import { Body, Controller, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { ApiTags, ApiBearerAuth } from "@nestjs/swagger";
import { EcommerceOrdersService } from "./orders.service";
import { CreateOrderDto, UpdateOrderStatusDto } from "../dto/order.dto";
import { JwtAuthGuard } from "../../../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../../../common/guards/roles.guard";
import { CurrentUser } from "../../../../common/decorators/current-user.decorator";

@ApiTags("ecommerce/orders")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller("ecommerce/orders")
export class EcommerceOrdersController {
  constructor(private readonly ordersService: EcommerceOrdersService) {}

  @Post()
  create(
    @Body() dto: CreateOrderDto,
    @CurrentUser() user: { sub: string; tenantId: string }
  ) {
    return this.ordersService.create(dto, user.sub, user.tenantId);
  }

  @Get()
  findAll(@CurrentUser() user: { sub: string; tenantId: string; role: string }) {
    return this.ordersService.findAll(user.tenantId, user.sub, user.role);
  }

  @Get("stats")
  stats(@CurrentUser() user: { tenantId: string }) {
    return this.ordersService.stats(user.tenantId);
  }

  @Patch(":id/status")
  updateStatus(
    @Param("id") id: string,
    @Body() dto: UpdateOrderStatusDto,
    @CurrentUser() user: { sub: string; role: string }
  ) {
    return this.ordersService.updateStatus(id, dto, user.sub, user.role);
  }
}
