import { Request, Response, NextFunction } from "express";
import { appointmentsService } from "./appointments.service";

export const appointmentsController = {
  async findAll(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await appointmentsService.findAll(req.user!.tenantId ?? "", req.user!.sub, req.user!.role);
      res.json({ success: true, data });
    } catch (err) { next(err); }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await appointmentsService.create(req.body, req.user!.sub, req.user!.tenantId ?? "");
      res.status(201).json({ success: true, data });
    } catch (err) { next(err); }
  },

  async updateStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await appointmentsService.updateStatus(
        String(req.params.id), String(req.body.status),
        req.user!.sub, req.user!.role, req.user!.tenantId ?? ""
      );
      res.json({ success: true, data });
    } catch (err) { next(err); }
  },

  async stats(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await appointmentsService.stats(req.user!.tenantId ?? "");
      res.json({ success: true, data });
    } catch (err) { next(err); }
  },
};
