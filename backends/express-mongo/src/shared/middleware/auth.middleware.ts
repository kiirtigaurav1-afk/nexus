import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../../config/env";
import { HTTP } from "../constants/http-status";
import { MSG } from "../constants/messages";

export interface JwtPayload {
  sub: string;
  email: string;
  role: string;
  tenantId?: string;
  nicheId?: string;
  isSuperAdmin?: boolean;
}

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

export function authenticate(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    res.status(HTTP.UNAUTHORIZED).json({
      success: false,
      message: MSG.TOKEN_MISSING,
      statusCode: HTTP.UNAUTHORIZED,
    });
    return;
  }

  try {
    req.user = jwt.verify(header.slice(7), env.jwtSecret) as JwtPayload;
    next();
  } catch {
    res.status(HTTP.UNAUTHORIZED).json({
      success: false,
      message: MSG.TOKEN_INVALID,
      statusCode: HTTP.UNAUTHORIZED,
    });
  }
}

export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(HTTP.UNAUTHORIZED).json({
        success: false,
        message: MSG.UNAUTHORIZED,
        statusCode: HTTP.UNAUTHORIZED,
      });
      return;
    }

    if (req.user.isSuperAdmin) {
      next();
      return;
    }

    const normalizedRoles = roles.map(r => r.toLowerCase());
    if (!normalizedRoles.includes(req.user.role?.toLowerCase())) {
      res.status(HTTP.FORBIDDEN).json({
        success: false,
        message: MSG.ROLE_REQUIRED(roles),
        statusCode: HTTP.FORBIDDEN,
      });
      return;
    }

    next();
  };
}

// Passes if the request is for the user's own resource (paramKey === user.sub) OR user has one of the allowed roles
export function requireSelfOrRole(paramKey: string, ...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(HTTP.UNAUTHORIZED).json({
        success: false,
        message: MSG.UNAUTHORIZED,
        statusCode: HTTP.UNAUTHORIZED,
      });
      return;
    }

    if (req.user.isSuperAdmin) {
      next();
      return;
    }

    const normalizedRoles = roles.map(r => r.toLowerCase());
    const isSelf = req.params[paramKey] === req.user.sub;
    if (isSelf || normalizedRoles.includes(req.user.role?.toLowerCase())) {
      next();
      return;
    }

    res.status(HTTP.FORBIDDEN).json({
      success: false,
      message: MSG.ROLE_REQUIRED(roles),
      statusCode: HTTP.FORBIDDEN,
    });
  };
}