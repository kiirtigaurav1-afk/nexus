import { Request, Response, NextFunction } from "express";
import { tenantsService } from "./tenants.service";

export const tenantsController = {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await tenantsService.create(req.body);
      res.status(201).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },

  async findAll(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await tenantsService.findAll(req.query.nicheId as string | undefined);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },

  async findOne(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await tenantsService.findOne(String(req.params.id));
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await tenantsService.update(String(req.params.id), req.body);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },

  async updateTheme(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await tenantsService.updateTheme(String(req.params.id), req.body);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },

  async remove(req: Request, res: Response, next: NextFunction) {
    try {
      await tenantsService.remove(String(req.params.id));
      res.json({ success: true, data: null });
    } catch (err) {
      next(err);
    }
  },
};