import { Request, Response, NextFunction } from "express";
import { drawsService } from "./draws.service";

export const drawsController = {
  async request(req: Request, res: Response, next: NextFunction) {
    try {
      const { loanId, amount } = req.body as { loanId: string; amount: number };
      const data = await drawsService.requestDraw(loanId, amount, req.user!.sub, req.user!.tenantId!);
      res.status(201).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },

  async findByLoan(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await drawsService.findByLoan(
        String(req.params.loanId),
        req.user!.sub,
        req.user!.role
      );
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },

  async updateStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await drawsService.updateStatus(String(req.params.id), req.body.status);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
};