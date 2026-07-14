import jwt from "jsonwebtoken";
import { User } from "../../database/models/user.model";
import { Tenant } from "../../database/models/tenant.model";
import { env } from "../../config/env";
import { NotFoundError } from "../../shared/errors/app-error";

class SuperAdminService {
  async getDashboard() {
    const [tenantCount, userCount, nicheGroups] = await Promise.all([
      Tenant.countDocuments(),
      User.countDocuments({ isSuperAdmin: false }),
      Tenant.aggregate([{ $group: { _id: "$nicheId", count: { $sum: 1 } } }]),
    ]);
    return { tenantCount, userCount, nicheGroups };
  }

  getNicheList() {
    return Tenant.aggregate([{ $group: { _id: "$nicheId", count: { $sum: 1 } } }]);
  }

  async impersonate(userId: string) {
    const user = await User.findById(userId);
    if (!user) throw new NotFoundError("User");

    const role = user.roles[0] ?? "CLIENT";
    const accessToken = jwt.sign(
      {
        sub: user.id,
        email: user.email,
        role,
        tenantId: user.tenantId,
        nicheId: user.nicheId,
        isSuperAdmin: false,
        impersonatedBySuperAdmin: true,
      },
      env.jwtSecret,
      { expiresIn: "1h" }
    );

    const { passwordHash: _, ...safe } = user.toObject();
    return { accessToken, user: safe };
  }

  async switchNicheTheme(tenantId: string, themeJson: Record<string, string>) {
    const tenant = await Tenant.findByIdAndUpdate(
      tenantId,
      { $set: { themeJson } },
      { new: true }
    );
    if (!tenant) throw new NotFoundError("Tenant");
    return tenant;
  }
}

export const superAdminService = new SuperAdminService();