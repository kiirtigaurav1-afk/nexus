import { Body, Controller, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { ApiTags, ApiBearerAuth } from "@nestjs/swagger";
import { EcommerceProductsService } from "./products.service";
import { CreateProductDto, UpdateProductStatusDto } from "../dto/product.dto";
import { JwtAuthGuard } from "../../../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../../../common/guards/roles.guard";
import { Roles } from "../../../../common/decorators/roles.decorator";
import { CurrentUser } from "../../../../common/decorators/current-user.decorator";

@ApiTags("ecommerce/products")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller("ecommerce/products")
export class EcommerceProductsController {
  constructor(private readonly productsService: EcommerceProductsService) {}

  @Post()
  create(
    @Body() dto: CreateProductDto,
    @CurrentUser() user: { sub: string; tenantId: string }
  ) {
    return this.productsService.create(dto, user.sub, user.tenantId);
  }

  @Get()
  findAll(@CurrentUser() user: { sub: string; tenantId: string; role: string }) {
    return this.productsService.findAll(user.tenantId, user.sub, user.role);
  }

  @Get("stats")
  stats(@CurrentUser() user: { tenantId: string }) {
    return this.productsService.stats(user.tenantId);
  }

  @Roles("SUPER_ADMIN", "ADMIN", "STAFF")
  @Patch(":id/status")
  updateStatus(
    @Param("id") id: string,
    @Body() dto: UpdateProductStatusDto,
    @CurrentUser() user: { sub: string; role: string }
  ) {
    return this.productsService.updateStatus(id, dto, user.sub, user.role);
  }
}
