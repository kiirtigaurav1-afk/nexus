import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const hash = await bcrypt.hash("SuperAdmin@1234", 12);

  await prisma.user.upsert({
    where: { email: "superadmin@nexus.dev" },
    create: {
      email: "superadmin@nexus.dev",
      passwordHash: hash,
      firstName: "Super",
      lastName: "Admin",
      isSuperAdmin: true,
      nicheId: "default",
    },
    update: {},
  });

  console.log("✓ Super admin seeded: superadmin@nexus.dev / SuperAdmin@1234");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());