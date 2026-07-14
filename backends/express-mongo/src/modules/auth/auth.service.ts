import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../../database/models/user.model";
import { Tenant } from "../../database/models/tenant.model";
import { env } from "../../config/env";
import { AppError, UnauthorizedError, ConflictError, NotFoundError } from "../../shared/errors/app-error";
import type { AuthResponse, NicheId } from "@nexus/types";

const SAFE_USER_FIELDS = "email firstName lastName tenantId nicheId isSuperAdmin isActive avatarUrl createdAt updatedAt lastLoginAt roles";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  nicheId?: string;
}

export interface UpdateProfilePayload {
  firstName?: string;
  lastName?: string;
  avatarUrl?: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

class AuthService {
  /** Build the AuthResponse (access + refresh token + user) for a given user document. */
  private buildAuthResponse(user: any): AuthResponse {
    const role = user.isSuperAdmin ? "SUPER_ADMIN" : (user.roles[0] ?? "CLIENT");

    const accessToken = jwt.sign(
      {
        sub: user.id,
        email: user.email,
        role,
        tenantId: user.tenantId,
        nicheId: user.nicheId,
        isSuperAdmin: user.isSuperAdmin,
      },
      env.jwtSecret,
      { expiresIn: env.jwtExpiresIn as any }
    );

    // Refresh token is a long-lived signed JWT — stateless, no DB required
    const refreshToken = jwt.sign(
      { sub: user.id, type: "refresh" },
      env.jwtSecret,
      { expiresIn: "30d" }
    );

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role,
        tenantId: (user.tenantId ?? "") as string,
        nicheId: user.nicheId as NicheId,
        isActive: user.isActive,
        createdAt: user.createdAt.toISOString(),
        updatedAt: user.updatedAt.toISOString(),
      },
    };
  }

  async login({ email, password }: LoginPayload): Promise<AuthResponse> {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !user.isActive) throw new UnauthorizedError("Invalid credentials");

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) throw new UnauthorizedError("Invalid credentials");

    user.lastLoginAt = new Date();
    await user.save();

    return this.buildAuthResponse(user);
  }

  /** Public self-service signup — always creates a borrower (CLIENT) account. */
  async register({ email, password, firstName, lastName, nicheId = "fintech" }: RegisterPayload): Promise<AuthResponse> {
    const normalizedEmail = email.toLowerCase().trim();

    if (!firstName?.trim() || !lastName?.trim()) throw new AppError("First and last name are required");
    if (!password || password.length < 8)        throw new AppError("Password must be at least 8 characters");

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) throw new ConflictError("Email");

    // Attach to the niche's demo tenant when one exists, so the new borrower shares the workspace.
    const tenant = await Tenant.findOne({ slug: `demo-${nicheId}` });

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      email:        normalizedEmail,
      passwordHash,
      firstName:    firstName.trim(),
      lastName:     lastName.trim(),
      tenantId:     tenant ? String(tenant._id) : undefined,
      nicheId,
      roles:        ["CLIENT"],
      isActive:     true,
      lastLoginAt:  new Date(),
    });

    return this.buildAuthResponse(user);
  }

  async updateProfile(userId: string, payload: UpdateProfilePayload) {
    const clean: UpdateProfilePayload = {};
    if (payload.firstName !== undefined) clean.firstName = payload.firstName.trim();
    if (payload.lastName  !== undefined) clean.lastName  = payload.lastName.trim();
    if (payload.avatarUrl !== undefined) clean.avatarUrl = payload.avatarUrl;

    const user = await User.findByIdAndUpdate(userId, { $set: clean }, { new: true }).select(SAFE_USER_FIELDS);
    if (!user) throw new NotFoundError("User");
    return user;
  }

  async changePassword(userId: string, { currentPassword, newPassword }: ChangePasswordPayload) {
    if (!newPassword || newPassword.length < 8) throw new AppError("New password must be at least 8 characters");

    const user = await User.findById(userId);
    if (!user) throw new NotFoundError("User");

    const valid = await bcrypt.compare(currentPassword ?? "", user.passwordHash);
    if (!valid) throw new AppError("Current password is incorrect");

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    await user.save();
    return { success: true };
  }

  async refresh(refreshToken: string): Promise<{ accessToken: string }> {
    let payload: any;
    try {
      payload = jwt.verify(refreshToken, env.jwtSecret);
    } catch {
      throw new UnauthorizedError("Invalid or expired refresh token");
    }

    if (payload.type !== "refresh") throw new UnauthorizedError("Invalid token type");

    const user = await User.findById(payload.sub);
    if (!user || !user.isActive) throw new UnauthorizedError("User not found or inactive");

    const role = user.isSuperAdmin ? "SUPER_ADMIN" : (user.roles[0] ?? "CLIENT");
    const accessToken = jwt.sign(
      { sub: user.id, email: user.email, role, tenantId: user.tenantId, nicheId: user.nicheId, isSuperAdmin: user.isSuperAdmin },
      env.jwtSecret,
      { expiresIn: env.jwtExpiresIn as any }
    );

    return { accessToken };
  }

  logout(): void {
    // Stateless JWT — client discards the tokens
  }

  async me(userId: string) {
    const user = await User.findById(userId).select(SAFE_USER_FIELDS);
    if (!user) throw new UnauthorizedError("User not found");
    return user;
  }
}

export const authService = new AuthService();