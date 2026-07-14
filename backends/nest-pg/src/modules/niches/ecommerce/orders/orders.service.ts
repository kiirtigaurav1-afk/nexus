import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from "@nestjs/common";
import { PrismaService } from "../../../../database/prisma.service";
import { CreateOrderDto, UpdateOrderStatusDto } from "../dto/order.dto";

const VALID_STATUSES = ["PENDING","CONFIRMED","PROCESSING","SHIPPED","DELIVERED","CANCELLED","REFUNDED"] as const;

@Injectable()
export class EcommerceOrdersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateOrderDto, customerId: string, tenantId: string) {
    const subtotal = dto.items.reduce((s, i) => s + i.price * i.qty, 0);
    const tax      = parseFloat((subtotal * 0.08).toFixed(2));
    const total    = subtotal + tax;
    const vendorId = dto.vendorId ?? dto.items[0]?.productId ?? customerId;

    return this.prisma.ecommerceOrder.create({
      data: {
        tenantId,
        customerId,
        vendorId,
        subtotal,
        tax,
        total,
        shippingLine1:   dto.shippingLine1,
        shippingCity:    dto.shippingCity,
        shippingState:   dto.shippingState,
        shippingZip:     dto.shippingZip,
        shippingCountry: dto.shippingCountry,
        notes:           dto.notes,
        items: {
          create: dto.items.map(i => ({
            productId: i.productId,
            name:      i.name,
            qty:       i.qty,
            price:     i.price,
          })),
        },
      },
      include: { items: true },
    });
  }

  findAll(tenantId: string, userId: string, role: string) {
    const isCustomer = role === "CLIENT";
    const isVendor   = role === "MANAGER";
    return this.prisma.ecommerceOrder.findMany({
      where: {
        tenantId,
        ...(isCustomer && { customerId: userId }),
        ...(isVendor   && { vendorId:   userId }),
      },
      include: { items: true },
      orderBy: { createdAt: "desc" },
    });
  }

  async stats(tenantId: string) {
    const [total, pending, processing, delivered] = await Promise.all([
      this.prisma.ecommerceOrder.count({ where: { tenantId } }),
      this.prisma.ecommerceOrder.count({ where: { tenantId, status: "PENDING" } }),
      this.prisma.ecommerceOrder.count({ where: { tenantId, status: "PROCESSING" } }),
      this.prisma.ecommerceOrder.count({ where: { tenantId, status: "DELIVERED" } }),
    ]);
    const revenue = await this.prisma.ecommerceOrder.aggregate({
      where: { tenantId, status: { in: ["DELIVERED","SHIPPED"] } },
      _sum: { total: true },
    });
    return { total, pending, processing, delivered, revenue: revenue._sum.total ?? 0 };
  }

  async updateStatus(id: string, dto: UpdateOrderStatusDto, userId: string, role: string) {
    if (!(VALID_STATUSES as readonly string[]).includes(dto.status)) {
      throw new BadRequestException(`Invalid status. Valid: ${VALID_STATUSES.join(", ")}`);
    }
    const order = await this.prisma.ecommerceOrder.findUnique({ where: { id } });
    if (!order) throw new NotFoundException("Order not found");
    if (role === "CLIENT" && order.customerId !== userId) throw new ForbiddenException();

    return this.prisma.ecommerceOrder.update({
      where: { id },
      data: {
        status:         dto.status,
        trackingNumber: dto.trackingNumber,
        notes:          dto.notes,
      },
      include: { items: true },
    });
  }
}
