import { Request, Response, NextFunction } from "express";
import { usersService } from "./users.service";

function toInt(val: unknown, fallback: number): number {
  const n = parseInt(String(val), 10);
  return isNaN(n) ? fallback : n;
}

export const usersController = {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await usersService.create(req.body);
      res.status(201).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },

  async findAll(req: Request, res: Response, next: NextFunction) {
    try {
      const { tenantId, nicheId, search, sortBy, sortOrder, cursor, limit } =
        req.query as Record<string, string | undefined>;

      const result = await usersService.findAll({
        tenantId,
        nicheId,
        search,
        sortBy:    typeof sortBy === "string" ? sortBy : undefined,
        sortOrder: sortOrder === "asc" || sortOrder === "desc" ? sortOrder : undefined,
        cursor:    typeof cursor === "string" ? cursor : null,
        limit:     limit !== undefined ? toInt(limit, 20) : undefined,
      });

      // Spread so response is: { success, data: [...], pagination: {...} }
      res.json({ success: true, ...result });
    } catch (err) {
      next(err);
    }
  },

  async findOne(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await usersService.findOne(String(req.params.id));
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await usersService.update(String(req.params.id), req.body);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },

  async remove(req: Request, res: Response, next: NextFunction) {
    try {
      await usersService.remove(String(req.params.id));
      res.json({ success: true, data: null });
    } catch (err) {
      next(err);
    }
  },
};