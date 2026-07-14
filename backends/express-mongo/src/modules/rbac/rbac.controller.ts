import { Request, Response, NextFunction } from "express";
import { rbacService } from "./rbac.service";

export const rbacController = {
  async createRole(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await rbacService.createRole(req.body);
      res.status(201).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },

  async findRoles(req: Request, res: Response, next: NextFunction) {
    try {
      const { nicheId, tenantId } = req.query as Record<string, string | undefined>;
      const data = await rbacService.findRoles({ nicheId, tenantId });
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },

  async assignRole(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId, roleName } = req.body as { userId: string; roleName: string };
      const data = await rbacService.assignRole(userId, roleName);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },

  async revokeRole(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId, roleName } = req.params as { userId: string; roleName: string };
      const data = await rbacService.revokeRole(userId, roleName);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
};