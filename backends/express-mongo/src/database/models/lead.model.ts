import mongoose, { Schema, Document } from "mongoose";

export interface ILead extends Document {
  tenantId:      string;
  buyerId?:      string;
  agentId?:      string;
  listingId?:    string;
  name:          string;
  email?:        string;
  phone?:        string;
  source:        "WEBSITE" | "REFERRAL" | "WALK_IN" | "SOCIAL" | "OTHER";
  status:        "NEW" | "CONTACTED" | "TOURING" | "OFFER_MADE" | "UNDER_CONTRACT" | "CLOSED" | "LOST";
  budget?:       number;
  preferredType?: "RESIDENTIAL" | "COMMERCIAL" | "LAND" | "RENTAL";
  notes?:        string;
  createdAt:     Date;
  updatedAt:     Date;
}

const LeadSchema = new Schema<ILead>(
  {
    tenantId:      { type: String, required: true, index: true },
    buyerId:       { type: String, index: true },
    agentId:       { type: String, index: true },
    listingId:     { type: String },
    name:          { type: String, required: true },
    email:         { type: String },
    phone:         { type: String },
    source:        { type: String, enum: ["WEBSITE", "REFERRAL", "WALK_IN", "SOCIAL", "OTHER"], default: "WEBSITE" },
    status:        { type: String, enum: ["NEW", "CONTACTED", "TOURING", "OFFER_MADE", "UNDER_CONTRACT", "CLOSED", "LOST"], default: "NEW" },
    budget:        { type: Number },
    preferredType: { type: String, enum: ["RESIDENTIAL", "COMMERCIAL", "LAND", "RENTAL"] },
    notes:         { type: String },
  },
  { timestamps: true }
);

export const Lead = mongoose.model<ILead>("Lead", LeadSchema);
