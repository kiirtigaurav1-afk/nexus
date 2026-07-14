import { Request, Response, NextFunction } from "express";
import type { ApiError } from "@nexus/types";
import { HTTP } from "../constants/http-status";
import { MSG } from "../constants/messages";
import { AppError } from "./app-error";

export function globalErrorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  // Mongoose duplicate key
  if ((err as any)?.code === 11000) {
    const field = Object.keys((err as any).keyValue ?? {})[0] ?? "field";
    res.status(HTTP.CONFLICT).json(error(HTTP.CONFLICT, MSG.ALREADY_EXISTS(field)));
    return;
  }

  // Mongoose validation
  if ((err as any)?.name === "ValidationError") {
    const errors: Record<string, string[]> = {};
    for (const [k, v] of Object.entries<any>((err as any).errors ?? {})) {
      errors[k] = [v.message];
    }
    res.status(HTTP.UNPROCESSABLE).json({
      success: false,
      message: MSG.VALIDATION_FAILED,
      statusCode: HTTP.UNPROCESSABLE,
      errors,
    } satisfies ApiError);
    return;
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json(error(err.statusCode, err.message));
    return;
  }

  const status = (err as any)?.status ?? (err as any)?.statusCode ?? HTTP.INTERNAL;
  const message = (err as any)?.message ?? MSG.INTERNAL_ERROR;
  res.status(status).json(error(status, message));
}

function error(statusCode: number, message: string): ApiError {
  return { success: false, message, statusCode };
}