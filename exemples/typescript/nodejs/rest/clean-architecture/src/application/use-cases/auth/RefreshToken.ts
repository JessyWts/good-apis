import { jwtProvider } from "@shared/security";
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

    try {
      // Verify old token
      const payload = jwtProvider.verify(oldToken);

      // Validate payload has required fields
      if (!payload.sub || !payload.email) {
        throw AppError.unauthorized("Invalid token payload");
      }

      // Generate new token with same payload
      const newToken = jwtProvider.sign({
        sub: payload.sub,
        email: payload.email,
        roles: payload.roles || [],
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
      // jwtProvider.verify() already throws AppError for invalid tokens
      if (error instanceof AppError) {
        throw error;
      }
      throw AppError.unauthorized("Invalid token");
    }
  }
}
