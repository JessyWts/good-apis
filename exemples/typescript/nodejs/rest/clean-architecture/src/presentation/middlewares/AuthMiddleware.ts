import { NextFunction, Request, Response } from "express";
import { JwtPayload } from "../../shared/security/JwtProvider";
import { AppError } from "../../shared/errors/AppError";
import { jwtProvider } from "@shared/security";
import { Roles } from "@domain/entities/Role";

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    roles: Roles[];
  };
}

export const authMiddleware = (
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): void => {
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
      id: payload.sub,
      email: payload.email,
      roles: payload.roles ?? [],
    };

    next();
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    throw AppError.unauthorized("Invalid or expired token");
  }
};
