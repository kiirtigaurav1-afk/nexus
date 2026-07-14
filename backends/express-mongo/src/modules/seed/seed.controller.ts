import { Request, Response, NextFunction } from "express";
import { seedService } from "./seed.service";
import { env } from "../../config/env";
import { HTTP } from "../../shared/constants/http-status";

export const seedController = {
  async seedDemo(req: Request, res: Response, next: NextFunction) {
    if (env.isProd) {
      res.status(HTTP.FORBIDDEN).json({ success: false, message: "Seeder is disabled in production", statusCode: HTTP.FORBIDDEN });
      return;
    }
    try {
      const data = await seedService.seedDemo((req.body as any)?.nicheId);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },

  async seedFintechData(req: Request, res: Response, next: NextFunction) {
    if (env.isProd) {
      res.status(HTTP.FORBIDDEN).json({ success: false, message: "Seeder is disabled in production", statusCode: HTTP.FORBIDDEN });
      return;
    }
    try {
      const data = await seedService.seedFintechData((req.body as any)?.nicheId ?? "fintech");
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },

  async seedHealthData(req: Request, res: Response, next: NextFunction) {
    if (env.isProd) {
      res.status(HTTP.FORBIDDEN).json({ success: false, message: "Seeder is disabled in production", statusCode: HTTP.FORBIDDEN });
      return;
    }
    try {
      const data = await seedService.seedHealthData((req.body as any)?.nicheId ?? "health");
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
};