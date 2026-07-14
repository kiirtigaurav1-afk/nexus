import { Injectable, NotFoundException, ConflictException } from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";

export interface CreateRoleDto {
  name: string;
  displayName: string;
  nicheId: string;
  tenantId?: string;
  permissionIds?: string[];
}

export interface AssignRoleDto {
  userId: string;
  roleId: string;
}

@Injectable()
export class RbacService {
  constructor(private readonly prisma: PrismaService) {}

  async createRole(dto: CreateRoleDto) {
    const existing = await this.prisma.role.findFirst({
      where: { name: dto.name, nicheId: dto.nicheId, tenantId: dto.tenantId ?? null },
    });
    if (existing) throw new ConflictException("Role already exists");

    return this.prisma.role.create({
      data: {
        name: dto.name,
        displayName: dto.displayName,
        nicheId: dto.nicheId,
        tenantId: dto.tenantId,
        permissions: dto.permissionIds
          ? { connect: dto.permissionIds.map((id) => ({ id })) }
          : undefined,
      },
      include: { permissions: true },
    });
  }

  findRoles(nicheId?: string, tenantId?: string) {
    return this.prisma.role.findMany({
      where: {
        ...(nicheId && { nicheId }),
        ...(tenantId !== undefined && { tenantId }),
      },
      include: { permissions: true },
    });
  }

  async assignRole(dto: AssignRoleDto) {
    const user = await this.prisma.user.findUnique({ where: { id: dto.userId } });
    if (!user) throw new NotFoundException("User not found");
    const role = await this.prisma.role.findUnique({ where: { id: dto.roleId } });
    if (!role) throw new NotFoundException("Role not found");

    return this.prisma.userRole.upsert({
      where: { userId_roleId: { userId: dto.userId, roleId: dto.roleId } },
      create: { userId: dto.userId, roleId: dto.roleId },
      update: {},
    });
  }

  async revokeRole(userId: string, roleId: string) {
    return this.prisma.userRole.deleteMany({ where: { userId, roleId } });
  }

  findPermissions() {
    return this.prisma.permission.findMany();
  }
}