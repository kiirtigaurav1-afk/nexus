import { Request, Response, NextFunction } from "express";
import { loansService } from "./loans.service";

export const loansController = {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await loansService.create(req.body, req.user!.sub, req.user!.tenantId!);
      res.status(201).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },

  async findAll(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await loansService.findAll(req.user!.tenantId!, req.user!.sub, req.user!.role);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },

  async findOne(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await loansService.findOne(String(req.params.id), req.user!.sub, req.user!.role);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },

  async updateStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { status, notes } = req.body as { status: string; notes?: string };
      const data = await loansService.updateStatus(String(req.params.id), status, notes);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
};