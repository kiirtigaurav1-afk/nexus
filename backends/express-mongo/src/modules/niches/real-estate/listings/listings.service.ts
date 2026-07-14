import { Listing } from "../../../../database/models/listing.model";
import { NotFoundError, ForbiddenError } from "../../../../shared/errors/app-error";

export interface CreateListingPayload {
  title:          string;
  address:        string;
  city:           string;
  state:          string;
  zip:            string;
  type:           string;
  price:          number;
  bedrooms?:      number;
  bathrooms?:     number;
  sqft?:          number;
  description?:   string;
  commissionRate?: number;
  notes?:         string;
}

class ListingsService {
  async findAll(tenantId: string, userId: string, role: string) {
    const filter: Record<string, unknown> = { tenantId };
    if (role === "STAFF") filter.agentId = userId;
    if (role === "MANAGER") filter.brokerId = userId;
    const listings = await Listing.find(filter).sort({ createdAt: -1 }).lean();
    return listings.map(l => ({ ...l, id: String(l._id) }));
  }

  async create(payload: CreateListingPayload, agentId: string, tenantId: string, brokerId?: string) {
    return Listing.create({
      tenantId,
      agentId,
      brokerId,
      title:          payload.title,
      address:        payload.address,
      city:           payload.city,
      state:          payload.state,
      zip:            payload.zip,
      type:           payload.type,
      price:          payload.price,
      bedrooms:       payload.bedrooms,
      bathrooms:      payload.bathrooms,
      sqft:           payload.sqft,
      description:    payload.description,
      commissionRate: payload.commissionRate ?? 3,
      notes:          payload.notes,
      status:         "ACTIVE",
      listedAt:       new Date(),
    });
  }

  async updateStatus(id: string, status: string, userId: string, role: string, tenantId: string) {
    const listing = await Listing.findById(id);
    if (!listing || listing.tenantId !== tenantId) throw new NotFoundError("Listing");
    if (role === "STAFF" && String(listing.agentId) !== userId) throw new ForbiddenError();
    listing.status = status as any;
    if (status === "SOLD") listing.soldAt = new Date();
    await listing.save();
    return listing;
  }

  async stats(tenantId: string) {
    const [total, active, underContract, sold, pending] = await Promise.all([
      Listing.countDocuments({ tenantId }),
      Listing.countDocuments({ tenantId, status: "ACTIVE" }),
      Listing.countDocuments({ tenantId, status: "UNDER_CONTRACT" }),
      Listing.countDocuments({ tenantId, status: "SOLD" }),
      Listing.countDocuments({ tenantId, status: "PENDING" }),
    ]);

    const soldListings = await Listing.find({ tenantId, status: "SOLD" }).lean();
    const totalRevenue = soldListings.reduce((sum, l) => sum + (l.price * (l.commissionRate / 100)), 0);

    return { total, active, underContract, sold, pending, totalRevenue };
  }
}

export const listingsService = new ListingsService();
