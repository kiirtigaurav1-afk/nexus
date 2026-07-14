import {
  Injectable,
  UnauthorizedException,
  NotFoundException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcryptjs";
import { PrismaService } from "../../database/prisma.service";
import { LoginDto } from "./dto/login.dto";
import type { AuthResponse, NicheId } from "@nexus/types";
import { randomBytes } from "crypto";

const SELECT_SAFE_USER = {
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
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService
  ) {}

  async login(dto: LoginDto): Promise<AuthResponse> {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
      include: { userRoles: { include: { role: true } } },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException("Invalid credentials");
    }

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) throw new UnauthorizedException("Invalid credentials");

    const primaryRole = user.isSuperAdmin
      ? "SUPER_ADMIN"
      : (user.userRoles[0]?.role.name ?? "CLIENT");

    const accessToken = await this.jwt.signAsync({
      sub: user.id,
      email: user.email,
      role: primaryRole,
      tenantId: user.tenantId,
      nicheId: user.nicheId,
      isSuperAdmin: user.isSuperAdmin,
    });

    const refreshToken = randomBytes(40).toString("hex");
    await this.prisma.refreshToken.create({
      data: {
        token: refreshToken,
        userId: user.id,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    });

    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: primaryRole,
        tenantId: (user.tenantId ?? "") as string,
        nicheId: user.nicheId as NicheId,
        isActive: user.isActive,
        createdAt: user.createdAt.toISOString(),
        updatedAt: user.updatedAt.toISOString(),
      },
    };
  }

  async refresh(token: string): Promise<{ accessToken: string }> {
    const stored = await this.prisma.refreshToken.findUnique({
      where: { token },
      include: { user: { include: { userRoles: { include: { role: true } } } } },
    });

    if (!stored || stored.expiresAt < new Date()) {
      throw new UnauthorizedException("Invalid or expired refresh token");
    }

    const { user } = stored;
    const primaryRole = user.isSuperAdmin
      ? "SUPER_ADMIN"
      : (user.userRoles[0]?.role.name ?? "CLIENT");

    const accessToken = await this.jwt.signAsync({
      sub: user.id,
      email: user.email,
      role: primaryRole,
      tenantId: user.tenantId,
      nicheId: user.nicheId,
      isSuperAdmin: user.isSuperAdmin,
    });

    return { accessToken };
  }

  async logout(token: string): Promise<void> {
    await this.prisma.refreshToken.delete({ where: { token } }).catch(() => null);
  }

  // Returns safe user fields — never exposes passwordHash
  async me(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: SELECT_SAFE_USER,
    });
    if (!user) throw new NotFoundException("User not found");
    return user;
  }
}