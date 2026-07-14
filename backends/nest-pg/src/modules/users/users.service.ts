import {
  Injectable,
  NotFoundException,
  ConflictException,
} from "@nestjs/common";
import * as bcrypt from "bcryptjs";
import { PrismaService } from "../../database/prisma.service";
import { CreateUserDto, UpdateUserDto } from "./dto/user.dto";

const SELECT_SAFE = {
  id: true,
  email: true,
  firstName: true,
  lastName: true,
  tenantId: true,
  nicheId: true,
  isSuperAdmin: true,
  isActive: true,
  avatarUrl: true,
  createdAt: true,
  updatedAt: true,
  lastLoginAt: true,
  userRoles: { include: { role: true } },
};

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateUserDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });
    if (existing) throw new ConflictException("Email already in use");

    const passwordHash = await bcrypt.hash(dto.password, 12);
    const user = await this.prisma.user.create({
      data: {
        email: dto.email.toLowerCase(),
        passwordHash,
        firstName: dto.firstName,
        lastName: dto.lastName,
        tenantId: dto.tenantId,
        nicheId: dto.nicheId ?? "default",
      },
      select: SELECT_SAFE,
    });

    if (dto.roleId) {
      await this.prisma.userRole.create({
        data: { userId: user.id, roleId: dto.roleId },
      });
    }

    return user;
  }

  findAll(tenantId?: string, nicheId?: string) {
    return this.prisma.user.findMany({
      where: {
        ...(tenantId && { tenantId }),
        ...(nicheId && { nicheId }),
      },
      select: SELECT_SAFE,
      orderBy: { createdAt: "desc" },
    });
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id }, select: SELECT_SAFE });
    if (!user) throw new NotFoundException("User not found");
    return user;
  }

  async update(id: string, dto: UpdateUserDto) {
    await this.findOne(id);
    return this.prisma.user.update({ where: { id }, data: dto, select: SELECT_SAFE });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.user.delete({ where: { id } });
  }
}