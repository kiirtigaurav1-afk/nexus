import mongoose, { Schema, Document } from "mongoose";

export interface ILoan extends Document {
  tenantId: string;
  borrowerUserId: string;
  brokerUserId?: string;
  amount: number;
  purpose: string;
  status: string;
  interestRate?: number;
  termMonths?: number;
  notes?: string;
  approvedAt?: Date;
  fundedAt?: Date;
  closedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const LoanSchema = new Schema<ILoan>(
  {
    tenantId: { type: String, required: true, index: true },
    borrowerUserId: { type: String, required: true, index: true },
    brokerUserId: { type: String },
    amount: { type: Number, required: true },
    purpose: { type: String, required: true },
    status: { type: String, default: "PENDING" },
    interestRate: { type: Number },
    termMonths: { type: Number },
    notes: { type: String },
    approvedAt: { type: Date },
    fundedAt: { type: Date },
    closedAt: { type: Date },
  },
  { timestamps: true }
);

export const Loan = mongoose.model<ILoan>("Loan", LoanSchema);