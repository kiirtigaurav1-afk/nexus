import mongoose, { Schema, Document } from "mongoose";

export interface IListing extends Document {
  tenantId:       string;
  agentId:        string;
  brokerId?:      string;
  title:          string;
  address:        string;
  city:           string;
  state:          string;
  zip:            string;
  type:           "RESIDENTIAL" | "COMMERCIAL" | "LAND" | "RENTAL";
  price:          number;
  bedrooms?:      number;
  bathrooms?:     number;
  sqft?:          number;
  status:         "ACTIVE" | "PENDING" | "UNDER_CONTRACT" | "SOLD" | "WITHDRAWN";
  description?:   string;
  commissionRate: number;
  listedAt:       Date;
  soldAt?:        Date;
  notes?:         string;
  createdAt:      Date;
  updatedAt:      Date;
}

const ListingSchema = new Schema<IListing>(
  {
    tenantId:       { type: String, required: true, index: true },
    agentId:        { type: String, required: true, index: true },
    brokerId:       { type: String, index: true },
    title:          { type: String, required: true },
    address:        { type: String, required: true },
    city:           { type: String, required: true },
    state:          { type: String, required: true },
    zip:            { type: String, required: true },
    type:           { type: String, enum: ["RESIDENTIAL", "COMMERCIAL", "LAND", "RENTAL"], required: true },
    price:          { type: Number, required: true },
    bedrooms:       { type: Number },
    bathrooms:      { type: Number },
    sqft:           { type: Number },
    status:         { type: String, enum: ["ACTIVE", "PENDING", "UNDER_CONTRACT", "SOLD", "WITHDRAWN"], default: "ACTIVE" },
    description:    { type: String },
    commissionRate: { type: Number, default: 3 },
    listedAt:       { type: Date, default: Date.now },
    soldAt:         { type: Date },
    notes:          { type: String },
  },
  { timestamps: true }
);

export const Listing = mongoose.model<IListing>("Listing", ListingSchema);
