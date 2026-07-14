import { Request, Response, NextFunction } from "express";
import { superAdminService } from "./super-admin.service";

export const superAdminController = {
  async getDashboard(_req: Request, res: Response, next: NextFunction) {
    try {
      const data = await superAdminService.getDashboard();
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },

  async getNicheList(_req: Request, res: Response, next: NextFunction) {
    try {
      const data = await superAdminService.getNicheList();
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },

  async impersonate(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await superAdminService.impersonate(String(req.params.userId));
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },

  async switchNicheTheme(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await superAdminService.switchNicheTheme(
        String(req.params.tenantId),
        req.body.themeJson
      );
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
};