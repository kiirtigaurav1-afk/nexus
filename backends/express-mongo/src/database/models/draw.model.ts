import mongoose, { Schema, Document } from "mongoose";

export interface IDraw extends Document {
  tenantId: string;
  loanId: string;
  amount: number;
  status: string;
  requestedAt: Date;
  approvedAt?: Date;
  fundedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const DrawSchema = new Schema<IDraw>(
  {
    tenantId: { type: String, required: true, index: true },
    loanId: { type: String, required: true, index: true },
    amount: { type: Number, required: true },
    status: { type: String, default: "PENDING" },
    requestedAt: { type: Date, default: Date.now },
    approvedAt: { type: Date },
    fundedAt: { type: Date },
  },
  { timestamps: true }
);

export const Draw = mongoose.model<IDraw>("Draw", DrawSchema);