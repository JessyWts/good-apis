import { Roles } from "@domain/entities/Role";
import { AppError } from "@shared/errors/AppError";
import jwt, { SignOptions, VerifyOptions } from "jsonwebtoken";
import type { StringValue } from "ms";

export interface JwtPayload {
  sub: string; // user id
  email: string;
  roles: Roles[];
  iat?: number; // Issued at
  exp?: number; // Expiration time
}

export class JwtProvider {
  private readonly secret: string;
  private readonly expiresIn: StringValue = "1h";

  constructor(secret?: string, expiresIn?: StringValue) {
    this.secret = secret || process.env.JWT_SECRET || "change-me-in-production";
    this.expiresIn =
      expiresIn || ((process.env.JWT_EXPIRES_IN || "7d") as StringValue);

    if (this.secret === "change-me-in-production") {
      console.warn(
        "⚠️  WARNING: Using default JWT secret. Set JWT_SECRET in .env"
      );
    }
  }

  sign(payload: Omit<JwtPayload, "iat" | "exp">): string {
    const options: SignOptions = {
      expiresIn: this.expiresIn,
      algorithm: "HS256",
    };

    return jwt.sign(payload, this.secret, options);
  }

  verify(token: string): JwtPayload {
    try {
      const options: VerifyOptions = {
        algorithms: ["HS256"],
      };
      const decoded = jwt.verify(token, this.secret, options);
      return decoded as unknown as JwtPayload;
    } catch (error) {
      if (error instanceof jwt.JsonWebTokenError) {
        throw AppError.unauthorized("Invalid token");
      }
      throw AppError.unauthorized("Token verification failed");
    }
  }

  /**
   * Decode token without verification (use with caution)
   */
  decode(token: string): JwtPayload | null {
    try {
      return jwt.decode(token) as unknown as JwtPayload;
    } catch {
      return null;
    }
  }
}
