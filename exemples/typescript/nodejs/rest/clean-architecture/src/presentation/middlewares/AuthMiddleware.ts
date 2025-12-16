import { Request, Response, NextFunction } from "express";
import * as jwt from "jsonwebtoken";

import { AppError } from "@shared/errors/AppError";
import { jwtProvider } from "@shared/security";
import { JwtPayload } from "@shared/security/JwtProvider";
import { Roles } from "@domain/entities/Role";

export interface AuthenticatedRequest extends Request {
  user?: {
    id: number;
    email: string;
    roles: Roles[];
  };
}

export function AuthMiddleware(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): Response<any, Record<string, any>> | void {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw AppError.unauthorized("Missing or invalid Authorization header");
    }

    const token = authHeader.substring("Bearer ".length).trim();
    if (!token) {
      throw AppError.unauthorized("Missing token");
    }

    const payload: JwtPayload = jwtProvider.verify(token);

    req.user = {
      id: Number(payload.sub),
      email: payload.email,
      roles: payload.roles ?? [],
    };

    next();
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    if (error instanceof jwt.JsonWebTokenError) {
      if (error instanceof jwt.TokenExpiredError) {
        throw AppError.unauthorized("Token has expired");
      }
      throw AppError.unauthorized("Invalid token");
    }

    throw AppError.unauthorized("Authentication failed");
  }
}
