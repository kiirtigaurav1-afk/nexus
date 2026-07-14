import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from "@nestjs/common";
import { PrismaService } from "../../../../database/prisma.service";
import { CreateProductDto, UpdateProductStatusDto } from "../dto/product.dto";

const VALID_STATUSES = ["ACTIVE","INACTIVE","OUT_OF_STOCK","PENDING_REVIEW"] as const;

@Injectable()
export class EcommerceProductsService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateProductDto, vendorId: string, tenantId: string) {
    return this.prisma.ecommerceProduct.create({
      data: {
        tenantId,
        vendorId,
        name:         dto.name,
        description:  dto.description,
        sku:          dto.sku,
        price:        dto.price,
        comparePrice: dto.comparePrice,
        stock:        dto.stock ?? 0,
        category:     dto.category,
        status:       "PENDING_REVIEW",
      },
    });
  }

  findAll(tenantId: string, userId: string, role: string) {
    const isVendor = role === "MANAGER";
    return this.prisma.ecommerceProduct.findMany({
      where: { tenantId, ...(isVendor && { vendorId: userId }) },
      orderBy: { createdAt: "desc" },
    });
  }

  async stats(tenantId: string) {
    const [total, active, outOfStock, pendingReview] = await Promise.all([
      this.prisma.ecommerceProduct.count({ where: { tenantId } }),
      this.prisma.ecommerceProduct.count({ where: { tenantId, status: "ACTIVE" } }),
      this.prisma.ecommerceProduct.count({ where: { tenantId, status: "OUT_OF_STOCK" } }),
      this.prisma.ecommerceProduct.count({ where: { tenantId, status: "PENDING_REVIEW" } }),
    ]);
    return { total, active, outOfStock, pendingReview };
  }

  async updateStatus(id: string, dto: UpdateProductStatusDto, userId: string, role: string) {
    if (!(VALID_STATUSES as readonly string[]).includes(dto.status)) {
      throw new BadRequestException(`Invalid status. Valid: ${VALID_STATUSES.join(", ")}`);
    }
    const product = await this.prisma.ecommerceProduct.findUnique({ where: { id } });
    if (!product) throw new NotFoundException("Product not found");
    if (role === "MANAGER" && product.vendorId !== userId) throw new ForbiddenException();
    return this.prisma.ecommerceProduct.update({ where: { id }, data: { status: dto.status } });
  }
}
