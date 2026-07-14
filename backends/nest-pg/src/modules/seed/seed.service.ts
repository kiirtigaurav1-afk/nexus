import { Injectable } from "@nestjs/common";
import * as bcrypt from "bcryptjs";
import { PrismaService } from "../../database/prisma.service";

const DEMO_PASSWORD = "Demo@1234";

@Injectable()
export class SeedService {
  constructor(private readonly prisma: PrismaService) {}

  async seedDemo(nicheId: string = "fintech") {
    const hash = await bcrypt.hash(DEMO_PASSWORD, 10);

    const tenant = await this.prisma.tenant.upsert({
      where: { slug: `demo-${nicheId}` },
      create: { name: `Demo ${nicheId} Tenant`, nicheId, slug: `demo-${nicheId}`, isActive: true },
      update: {},
    });

    const roles = await Promise.all(
      ["ADMIN", "MANAGER", "CLIENT"].map((name) =>
        this.prisma.role.upsert({
          where: { name_nicheId_tenantId: { name, nicheId, tenantId: tenant.id } },
          create: { name, displayName: name, nicheId, tenantId: tenant.id },
          update: {},
        })
      )
    );

    const [adminRole, , clientRole] = roles as NonNullable<(typeof roles)[0]>[];

    const accounts = await Promise.all([
      this.upsertUser(`admin@demo-${nicheId}.com`, hash, "Demo", "Admin", tenant.id, nicheId, adminRole!.id),
      this.upsertUser(`client@demo-${nicheId}.com`, hash, "Demo", "Client", tenant.id, nicheId, clientRole!.id),
    ]);

    return {
      accounts: accounts.map((u) => ({
        email: u.email,
        password: DEMO_PASSWORD,
        role: u.userRoles[0]?.role.name,
      })),
      seededAt: new Date().toISOString(),
      niche: nicheId,
    };
  }

  private async upsertUser(
    email: string,
    hash: string,
    firstName: string,
    lastName: string,
    tenantId: string,
    nicheId: string,
    roleId: string
  ) {
    const user = await this.prisma.user.upsert({
      where: { email },
      create: { email, passwordHash: hash, firstName, lastName, tenantId, nicheId },
      update: {},
      include: { userRoles: { include: { role: true } } },
    });

    if (user.userRoles.length === 0) {
      await this.prisma.userRole.create({ data: { userId: user.id, roleId } });
      return this.prisma.user.findUniqueOrThrow({
        where: { id: user.id },
        include: { userRoles: { include: { role: true } } },
      });
    }
    return user;
  }
}