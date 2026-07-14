import { Request, Response, NextFunction } from "express";
import { authService } from "./auth.service";

export const authController = {
  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await authService.login(req.body);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },

  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await authService.register(req.body);
      res.status(201).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },

  async updateProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await authService.updateProfile(req.user!.sub, req.body);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },

  async changePassword(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await authService.changePassword(req.user!.sub, req.body);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },

  async refresh(req: Request, res: Response, next: NextFunction) {
    try {
      const { refreshToken } = req.body as { refreshToken: string };
      const data = await authService.refresh(refreshToken);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },

  async logout(_req: Request, res: Response, _next: NextFunction) {
    authService.logout();
    res.json({ success: true, data: null });
  },

  async me(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await authService.me(req.user!.sub);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
};