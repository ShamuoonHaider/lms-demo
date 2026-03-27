import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import type { JwtPayload, AuthRequest, UserRole } from "@/types/index.js";
import { AppError } from "./error-handler.js";

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-key";

export function authenticate(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
      throw new AppError("No token provided", 401, "UNAUTHORIZED");
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      throw new AppError("Invalid token format", 401, "UNAUTHORIZED");
    }

    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;
    req.user = decoded;
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      next(new AppError("Invalid token", 401, "INVALID_TOKEN"));
    } else if (error instanceof jwt.TokenExpiredError) {
      next(new AppError("Token expired", 401, "TOKEN_EXPIRED"));
    } else {
      next(error);
    }
  }
}

export function requireRole(...roles: UserRole[]) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError("Authentication required", 401, "UNAUTHORIZED"));
      return;
    }

    if (!roles.includes(req.user.role)) {
      next(
        new AppError(
          `Insufficient permissions. Required: ${roles.join(" or ")}`,
          403,
          "FORBIDDEN"
        )
      );
      return;
    }

    next();
  };
}

export function optionalAuth(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader?.startsWith("Bearer ")) {
      const token = authHeader.split(" ")[1];
      const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;
      req.user = decoded;
    }
    next();
  } catch {
    // Token invalid or expired, but that's OK for optional auth
    next();
  }
}
