import * as jwt from "jsonwebtoken";
import { AppError } from "@shared/errors/AppError";

export interface RefreshTokenResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    expiresIn: number;
  };
}

/**
 * RefreshToken Use Case
 * Generates a new token from an existing valid token
 */
export class RefreshToken {
  execute(oldToken: string): RefreshTokenResponse {
    if (!oldToken) {
      throw AppError.validationError("Token is required");
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error("JWT_SECRET environment variable is not set");
    }

    try {
      // Verify old token
      const decoded = jwt.verify(oldToken, secret) as { userId: number };

      if (!decoded.userId) {
        throw new Error("Invalid token payload");
      }

      // Generate new token
      const newToken = jwt.sign({ userId: decoded.userId }, secret, {
        expiresIn: "24h",
      });
      const expiresIn = 24 * 60 * 60;

      return {
        success: true,
        message: "Token refreshed successfully",
        data: {
          token: newToken,
          expiresIn,
        },
      };
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw AppError.unauthorized("Token has expired");
      }
      throw AppError.unauthorized("Invalid token");
    }
  }
}
