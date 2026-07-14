import bcrypt from "bcryptjs";
import { User } from "../../database/models/user.model";
import { NotFoundError, ConflictError } from "../../shared/errors/app-error";
import { paginate, PaginateResult } from "../../shared/utils/paginate";

export interface CreateUserPayload {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  tenantId?: string;
  nicheId?: string;
  role?: string;
}

export interface UpdateUserPayload {
  firstName?: string;
  lastName?: string;
  isActive?: boolean;
  avatarUrl?: string;
}

export interface ListUsersOptions {
  tenantId?: string;
  nicheId?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  cursor?: string | null;
  limit?: number;
}

const SAFE_SELECT = "-passwordHash";

class UsersService {
  async create(payload: CreateUserPayload) {
    const existing = await User.findOne({ email: payload.email.toLowerCase() });
    if (existing) throw new ConflictError("Email");

    const passwordHash = await bcrypt.hash(payload.password, 12);
    const user = await User.create({
      email: payload.email.toLowerCase(),
      passwordHash,
      firstName: payload.firstName,
      lastName: payload.lastName,
      tenantId: payload.tenantId,
      nicheId: payload.nicheId ?? "default",
      roles: payload.role ? [payload.role] : [],
    });

    const { passwordHash: _, ...safe } = user.toObject();
    return safe;
  }

  findAll(options: ListUsersOptions): Promise<PaginateResult<any>> {
    return paginate(
      User,
      {
        baseFilter: {
          ...(options.tenantId && { tenantId: options.tenantId }),
          ...(options.nicheId  && { nicheId:  options.nicheId  }),
        },
        search:       options.search,
        searchFields: ["email", "firstName", "lastName"],
        sortBy:       options.sortBy    ?? "createdAt",
        sortOrder:    options.sortOrder ?? "desc",
        cursor:       options.cursor,
        limit:        options.limit,
      },
      SAFE_SELECT,
    );
  }

  async findOne(id: string) {
    const user = await User.findById(id).select(SAFE_SELECT);
    if (!user) throw new NotFoundError("User");
    return user;
  }

  async update(id: string, payload: UpdateUserPayload) {
    const user = await User.findByIdAndUpdate(
      id,
      { $set: payload },
      { new: true }
    ).select(SAFE_SELECT);
    if (!user) throw new NotFoundError("User");
    return user;
  }

  async remove(id: string) {
    const user = await User.findByIdAndDelete(id);
    if (!user) throw new NotFoundError("User");
    return null;
  }
}

export const usersService = new UsersService();