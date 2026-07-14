import { Lead } from "../../../../database/models/lead.model";
import { NotFoundError, ForbiddenError } from "../../../../shared/errors/app-error";

export interface CreateLeadPayload {
  name:           string;
  email?:         string;
  phone?:         string;
  source?:        string;
  budget?:        number;
  preferredType?: string;
  notes?:         string;
  listingId?:     string;
}

class LeadsService {
  async findAll(tenantId: string, userId: string, role: string) {
    const filter: Record<string, unknown> = { tenantId };
    if (role === "STAFF")  filter.agentId = userId;
    if (role === "CLIENT") filter.buyerId  = userId;
    const leads = await Lead.find(filter).sort({ createdAt: -1 }).lean();
    return leads.map(l => ({ ...l, id: String(l._id) }));
  }

  async create(payload: CreateLeadPayload, agentId: string, tenantId: string) {
    return Lead.create({
      tenantId,
      agentId,
      name:          payload.name,
      email:         payload.email,
      phone:         payload.phone,
      source:        payload.source ?? "WEBSITE",
      budget:        payload.budget,
      preferredType: payload.preferredType,
      notes:         payload.notes,
      listingId:     payload.listingId,
      status:        "NEW",
    });
  }

  async updateStatus(id: string, status: string, notes: string | undefined, userId: string, role: string, tenantId: string) {
    const lead = await Lead.findById(id);
    if (!lead || lead.tenantId !== tenantId) throw new NotFoundError("Lead");
    if (role === "STAFF" && String(lead.agentId) !== userId) throw new ForbiddenError();
    lead.status = status as any;
    if (notes !== undefined) lead.notes = notes;
    await lead.save();
    return lead;
  }

  async stats(tenantId: string) {
    const [total, newLeads, touring, offerMade, closed, lost] = await Promise.all([
      Lead.countDocuments({ tenantId }),
      Lead.countDocuments({ tenantId, status: "NEW" }),
      Lead.countDocuments({ tenantId, status: "TOURING" }),
      Lead.countDocuments({ tenantId, status: "OFFER_MADE" }),
      Lead.countDocuments({ tenantId, status: "CLOSED" }),
      Lead.countDocuments({ tenantId, status: "LOST" }),
    ]);
    return { total, new: newLeads, touring, offerMade, closed, lost };
  }
}

export const leadsService = new LeadsService();
