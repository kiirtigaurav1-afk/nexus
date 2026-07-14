import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";
import { JwtService } from "@nestjs/jwt";

@Injectable()
export class SuperAdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService
  ) {}

  async getDashboard() {
    const [tenantCount, userCount, activeNiches] = await Promise.all([
      this.prisma.tenant.count(),
      this.prisma.user.count({ where: { isSuperAdmin: false } }),
      this.prisma.tenant.groupBy({ by: ["nicheId"], _count: { id: true } }),
    ]);
    return { tenantCount, userCount, activeNiches };
  }

  async impersonate(userId: string) {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      include: { userRoles: { include: { role: true } } },
    });

    const primaryRole = user.userRoles[0]?.role.name ?? "CLIENT";
    const token = await this.jwt.signAsync(
      {
        sub: user.id,
        email: user.email,
        role: primaryRole,
        tenantId: user.tenantId,
        nicheId: user.nicheId,
        isSuperAdmin: false,
        impersonatedBySuperAdmin: true,
      },
      { expiresIn: "1h" }
    );
    return { accessToken: token, user };
  }

  async switchNicheTheme(tenantId: string, themeJson: Record<string, string>) {
    return this.prisma.tenant.update({
      where: { id: tenantId },
      data: { themeJson },
    });
  }

  getNicheList() {
    return this.prisma.tenant.groupBy({ by: ["nicheId"], _count: { id: true } });
  }
}