import { Response, NextFunction } from "express";

import { AuthenticatedRequest } from "./AuthMiddleware";
import { AppError } from "@shared/errors/AppError";
import { Roles } from "@domain/entities/Role";

/**
 * Authorization Middleware
 * Checks if user has required roles
 */
export function authorizeMiddleware(allowedRoles: Roles[]) {
  return (
    req: AuthenticatedRequest,
    _res: Response,
    next: NextFunction
  ): void => {
    // Check if user is authenticated
    if (!req.user) {
      throw AppError.unauthorized("User not authenticated");
    }

    // Check if user has one of the allowed roles
    const hasRole = req.user.roles.some((role) => allowedRoles.includes(role));

    if (!hasRole) {
      throw AppError.forbidden(
        `Insufficient permissions. Required roles: ${allowedRoles.join(", ")}`
      );
    }

    next();
  };
}
