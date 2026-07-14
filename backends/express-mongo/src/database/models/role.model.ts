import mongoose, { Schema, Document } from "mongoose";

export interface IRole extends Document {
  name: string;
  displayName: string;
  nicheId: string;
  tenantId?: string;
  permissions: string[];
  createdAt: Date;
  updatedAt: Date;
}

const RoleSchema = new Schema<IRole>(
  {
    name: { type: String, required: true },
    displayName: { type: String, required: true },
    nicheId: { type: String, required: true },
    tenantId: { type: String },
    permissions: [{ type: String }],
  },
  { timestamps: true }
);

RoleSchema.index({ name: 1, nicheId: 1, tenantId: 1 }, { unique: true });

export const Role = mongoose.model<IRole>("Role", RoleSchema);