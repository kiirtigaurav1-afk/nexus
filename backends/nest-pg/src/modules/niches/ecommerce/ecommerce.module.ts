import { Module } from "@nestjs/common";
import { EcommerceProductsController } from "./products/products.controller";
import { EcommerceProductsService } from "./products/products.service";
import { EcommerceOrdersController } from "./orders/orders.controller";
import { EcommerceOrdersService } from "./orders/orders.service";

@Module({
  controllers: [EcommerceProductsController, EcommerceOrdersController],
  providers:   [EcommerceProductsService,    EcommerceOrdersService],
})
export class NicheEcommerceModule {}
