import { Appointment } from "../../../../database/models/appointment.model";
import { NotFoundError, ForbiddenError } from "../../../../shared/errors/app-error";

export interface CreateAppointmentPayload {
  practitionerId: string;
  type:           string;
  scheduledAt:    string;
  durationMin?:   number;
  reasonForVisit?: string;
  isVirtual?:     boolean;
  consultationFee?: number;
}

class AppointmentsService {
  async findAll(tenantId: string, userId: string, role: string) {
    const filter: Record<string, unknown> = { tenantId };
    if (role === "CLIENT")        filter.patientId      = userId;
    if (role === "PRACTITIONER")  filter.practitionerId = userId;
    const appts = await Appointment.find(filter).sort({ scheduledAt: -1 }).lean();
    return appts.map(a => ({ ...a, id: String(a._id) }));
  }

  async create(payload: CreateAppointmentPayload, patientId: string, tenantId: string) {
    return Appointment.create({
      tenantId,
      patientId,
      practitionerId: payload.practitionerId,
      type:           payload.type,
      scheduledAt:    new Date(payload.scheduledAt),
      durationMin:    payload.durationMin ?? 30,
      reasonForVisit: payload.reasonForVisit,
      isVirtual:      payload.isVirtual ?? false,
      consultationFee: payload.consultationFee ?? 150,
      status:         "SCHEDULED",
    });
  }

  async updateStatus(id: string, status: string, userId: string, role: string, tenantId: string) {
    const appt = await Appointment.findById(id);
    if (!appt || appt.tenantId !== tenantId) throw new NotFoundError("Appointment");
    if (role === "CLIENT" && String(appt.patientId) !== userId) throw new ForbiddenError();
    appt.status = status as any;
    if (status === "COMPLETED") {
      // no-op for now — could add completedAt
    }
    await appt.save();
    return appt;
  }

  async stats(tenantId: string) {
    const [total, scheduled, completed, today] = await Promise.all([
      Appointment.countDocuments({ tenantId }),
      Appointment.countDocuments({ tenantId, status: { $in: ["SCHEDULED", "CONFIRMED"] } }),
      Appointment.countDocuments({ tenantId, status: "COMPLETED" }),
      Appointment.countDocuments({
        tenantId,
        scheduledAt: {
          $gte: new Date(new Date().setHours(0, 0, 0, 0)),
          $lte: new Date(new Date().setHours(23, 59, 59, 999)),
        },
      }),
    ]);
    return { total, scheduled, completed, today };
  }
}

export const appointmentsService = new AppointmentsService();
