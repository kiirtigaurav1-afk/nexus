import { Request, Response, NextFunction } from "express";
import { listingsService } from "./listings.service";

export const listingsController = {
  async findAll(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await listingsService.findAll(req.user!.tenantId ?? "", req.user!.sub, req.user!.role);
      res.json({ success: true, data });
    } catch (err) { next(err); }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await listingsService.create(req.body, req.user!.sub, req.user!.tenantId ?? "", req.user!.sub);
      res.status(201).json({ success: true, data });
    } catch (err) { next(err); }
  },

  async updateStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await listingsService.updateStatus(
        String(req.params.id), String(req.body.status),
        req.user!.sub, req.user!.role, req.user!.tenantId ?? ""
      );
      res.json({ success: true, data });
    } catch (err) { next(err); }
  },

  async stats(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await listingsService.stats(req.user!.tenantId ?? "");
      res.json({ success: true, data });
    } catch (err) { next(err); }
  },
};
