import mongoose, { Schema, Document } from "mongoose";

export interface ITenant extends Document {
  name: string;
  nicheId: string;
  slug: string;
  logoUrl?: string;
  primaryColor?: string;
  accentColor?: string;
  themeJson?: Record<string, string>;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const TenantSchema = new Schema<ITenant>(
  {
    name: { type: String, required: true, trim: true },
    nicheId: { type: String, required: true, index: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    logoUrl: { type: String },
    primaryColor: { type: String },
    accentColor: { type: String },
    themeJson: { type: Schema.Types.Mixed },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Tenant = mongoose.model<ITenant>("Tenant", TenantSchema);