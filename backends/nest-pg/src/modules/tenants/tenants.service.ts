import {
  Injectable,
  ConflictException,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";
import { CreateTenantDto, UpdateTenantDto, UpdateTenantThemeDto } from "./dto/tenant.dto";

@Injectable()
export class TenantsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateTenantDto) {
    const existing = await this.prisma.tenant.findUnique({ where: { slug: dto.slug } });
    if (existing) throw new ConflictException("Slug already in use");
    return this.prisma.tenant.create({ data: dto });
  }

  findAll(nicheId?: string) {
    return this.prisma.tenant.findMany({
      where: nicheId ? { nicheId } : undefined,
      orderBy: { createdAt: "desc" },
    });
  }

  async findOne(id: string) {
    const t = await this.prisma.tenant.findUnique({ where: { id } });
    if (!t) throw new NotFoundException("Tenant not found");
    return t;
  }

  async update(id: string, dto: UpdateTenantDto) {
    await this.findOne(id);
    return this.prisma.tenant.update({ where: { id }, data: dto });
  }

  async updateTheme(id: string, dto: UpdateTenantThemeDto) {
    await this.findOne(id);
    return this.prisma.tenant.update({
      where: { id },
      data: {
        ...(dto.primaryColor && { primaryColor: dto.primaryColor }),
        ...(dto.accentColor && { accentColor: dto.accentColor }),
        ...(dto.themeJson && { themeJson: dto.themeJson }),
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.tenant.delete({ where: { id } });
  }
}