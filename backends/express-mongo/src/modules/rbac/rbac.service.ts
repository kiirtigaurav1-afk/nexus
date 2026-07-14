import { Role } from "../../database/models/role.model";
import { User } from "../../database/models/user.model";
import { NotFoundError } from "../../shared/errors/app-error";

export interface CreateRolePayload {
  name: string;
  displayName: string;
  nicheId: string;
  tenantId?: string;
  permissions?: string[];
}

class RbacService {
  createRole(payload: CreateRolePayload) {
    return Role.create(payload);
  }

  findRoles(filters: { nicheId?: string; tenantId?: string }) {
    return Role.find({
      ...(filters.nicheId && { nicheId: filters.nicheId }),
      ...(filters.tenantId !== undefined && { tenantId: filters.tenantId }),
    });
  }

  async assignRole(userId: string, roleName: string) {
    const user = await User.findByIdAndUpdate(
      userId,
      { $addToSet: { roles: roleName } },
      { new: true }
    ).select("-passwordHash");
    if (!user) throw new NotFoundError("User");
    return user;
  }

  async revokeRole(userId: string, roleName: string) {
    const user = await User.findByIdAndUpdate(
      userId,
      { $pull: { roles: roleName } },
      { new: true }
    ).select("-passwordHash");
    if (!user) throw new NotFoundError("User");
    return user;
  }
}

export const rbacService = new RbacService();