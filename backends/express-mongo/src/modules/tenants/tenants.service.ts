import { Tenant } from "../../database/models/tenant.model";
import { NotFoundError, ConflictError } from "../../shared/errors/app-error";

export interface CreateTenantPayload {
  name: string;
  nicheId: string;
  slug: string;
  logoUrl?: string;
  primaryColor?: string;
  accentColor?: string;
}

export interface UpdateTenantPayload {
  name?: string;
  logoUrl?: string;
  isActive?: boolean;
}

export interface UpdateThemePayload {
  primaryColor?: string;
  accentColor?: string;
  themeJson?: Record<string, string>;
}

class TenantsService {
  async create(payload: CreateTenantPayload) {
    const existing = await Tenant.findOne({ slug: payload.slug });
    if (existing) throw new ConflictError("Slug");
    return Tenant.create(payload);
  }

  findAll(nicheId?: string) {
    return Tenant.find(nicheId ? { nicheId } : {}).sort({ createdAt: -1 });
  }

  async findOne(id: string) {
    const tenant = await Tenant.findById(id);
    if (!tenant) throw new NotFoundError("Tenant");
    return tenant;
  }

  async update(id: string, payload: UpdateTenantPayload) {
    const tenant = await Tenant.findByIdAndUpdate(
      id,
      { $set: payload },
      { new: true }
    );
    if (!tenant) throw new NotFoundError("Tenant");
    return tenant;
  }

  async updateTheme(id: string, payload: UpdateThemePayload) {
    const $set: Record<string, unknown> = {};
    if (payload.primaryColor) $set.primaryColor = payload.primaryColor;
    if (payload.accentColor) $set.accentColor = payload.accentColor;
    if (payload.themeJson) $set.themeJson = payload.themeJson;

    const tenant = await Tenant.findByIdAndUpdate(id, { $set }, { new: true });
    if (!tenant) throw new NotFoundError("Tenant");
    return tenant;
  }

  async remove(id: string) {
    const tenant = await Tenant.findByIdAndDelete(id);
    if (!tenant) throw new NotFoundError("Tenant");
    return null;
  }
}

export const tenantsService = new TenantsService();