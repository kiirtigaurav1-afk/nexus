import mongoose, { Schema, Document } from "mongoose";

export interface IAppointment extends Document {
  tenantId:       string;
  patientId:      string;
  practitionerId: string;
  type:           "CONSULTATION" | "FOLLOW_UP" | "PROCEDURE" | "CHECKUP";
  status:         "SCHEDULED" | "CONFIRMED" | "COMPLETED" | "CANCELLED" | "NO_SHOW";
  scheduledAt:    Date;
  durationMin:    number;
  reasonForVisit?: string;
  diagnosis?:     string;
  notes?:         string;
  isVirtual:      boolean;
  consultationFee: number;
  createdAt:      Date;
  updatedAt:      Date;
}

const AppointmentSchema = new Schema<IAppointment>(
  {
    tenantId:       { type: String, required: true, index: true },
    patientId:      { type: String, required: true, index: true },
    practitionerId: { type: String, required: true, index: true },
    type:           { type: String, enum: ["CONSULTATION", "FOLLOW_UP", "PROCEDURE", "CHECKUP"], required: true },
    status:         { type: String, enum: ["SCHEDULED", "CONFIRMED", "COMPLETED", "CANCELLED", "NO_SHOW"], default: "SCHEDULED" },
    scheduledAt:    { type: Date, required: true },
    durationMin:    { type: Number, default: 30 },
    reasonForVisit: { type: String },
    diagnosis:      { type: String },
    notes:          { type: String },
    isVirtual:      { type: Boolean, default: false },
    consultationFee: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Appointment = mongoose.model<IAppointment>("Appointment", AppointmentSchema);
