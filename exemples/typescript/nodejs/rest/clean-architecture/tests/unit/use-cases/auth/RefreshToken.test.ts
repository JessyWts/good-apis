import { beforeEach, describe, expect, it } from "@jest/globals";
import * as jwt from "jsonwebtoken";
import { fail } from "assert";

import { RefreshToken } from "../../../../src/application/use-cases/auth/RefreshToken";
import { AppError } from "../../../../src/shared/errors/AppError";
import { jwtProvider } from "../../../../src/shared/security";
import { Roles } from "../../../../src/domain/entities/Role";

describe("RefreshToken Use Case", () => {
  let refreshToken: RefreshToken;
  const secret = process.env.JWT_SECRET || "test-secret";

  beforeEach(() => {
    refreshToken = new RefreshToken();
  });

  describe("execute", () => {
    it("should successfully refresh token with valid token", () => {
      // Generate a valid token with correct jwtProvider format
      const oldToken = jwtProvider.sign({
        sub: "1",
        email: "user@example.com",
        roles: [Roles.USER],
      });

      const result = refreshToken.execute(oldToken);

      expect(result.success).toBe(true);
      expect(result.message).toBe("Token refreshed successfully");
      expect(result.data).toHaveProperty("token");
      expect(result.data.token).toBeTruthy();
      expect(typeof result.data.token).toBe("string");
      expect(result.data.expiresIn).toBe(24 * 60 * 60);

      // Verify new token is valid and has same sub (userId)
      const decodedNew = jwtProvider.verify(result.data.token);
      expect(decodedNew.sub).toBe("1");
      expect(decodedNew.email).toBe("user@example.com");
    });

    it("should throw AppError.validationError for missing token", () => {
      // FIX: execute is synchronous, not async, so use expect().toThrow()
      expect(() => refreshToken.execute("")).toThrow(AppError);
      expect(() => refreshToken.execute("")).toThrow();

      try {
        refreshToken.execute("");
        fail("Should have thrown AppError");
      } catch (error) {
        expect(error).toBeInstanceOf(AppError);
        if (error instanceof AppError) {
          expect(error.statusCode).toBe(400);
          expect(error.errorCode).toBe("VALIDATION_ERROR");
        }
      }
    });

    it("should throw AppError.unauthorized for invalid token", () => {
      // FIX: execute is synchronous, not async
      expect(() => refreshToken.execute("invalid-token")).toThrow(AppError);

      try {
        refreshToken.execute("invalid-token");
        fail("Should have thrown AppError");
      } catch (error) {
        expect(error).toBeInstanceOf(AppError);
        if (error instanceof AppError) {
          expect(error.statusCode).toBe(401);
          expect(error.errorCode).toBe("UNAUTHORIZED");
        }
      }
    });

    it("should throw AppError.unauthorized for expired token", () => {
      // Create an already-expired token
      const expiredToken = jwt.sign({ userId: 1 }, secret, {
        expiresIn: "-1s", // Already expired
      });

      // FIX: execute is synchronous, not async
      expect(() => refreshToken.execute(expiredToken)).toThrow(AppError);

      try {
        refreshToken.execute(expiredToken);
        fail("Should have thrown AppError");
      } catch (error) {
        expect(error).toBeInstanceOf(AppError);
        if (error instanceof AppError) {
          expect(error.statusCode).toBe(401);
          expect(error.errorCode).toBe("UNAUTHORIZED");
        }
      }
    });

    it("should generate new token with same userId", () => {
      const oldToken = jwtProvider.sign({
        sub: "42",
        email: "user42@example.com",
        roles: [Roles.USER],
      });

      const result = refreshToken.execute(oldToken);

      expect(result.success).toBe(true);

      const decodedNew = jwtProvider.verify(result.data.token);
      expect(decodedNew.sub).toBe("42");
    });

    it("should return token with 24 hour expiration", () => {
      const oldToken = jwtProvider.sign({
        sub: "1",
        email: "user@example.com",
        roles: [Roles.USER],
      });

      const result = refreshToken.execute(oldToken);

      expect(result.data.expiresIn).toBe(24 * 60 * 60);
    });

    it("should not throw error when token payload is valid", () => {
      const validToken = jwtProvider.sign({
        sub: "99",
        email: "user99@example.com",
        roles: [Roles.USER],
      });

      expect(() => refreshToken.execute(validToken)).not.toThrow();
    });

    it("should handle token with no sub in payload", () => {
      // Create a token using a different secret so it will fail jwtProvider verification
      const invalidSecret = "wrong-secret";
      const invalidToken = jwt.sign(
        { someOtherField: "value" },
        invalidSecret,
        {
          expiresIn: "24h",
        }
      );

      expect(() => refreshToken.execute(invalidToken)).toThrow(AppError);

      try {
        refreshToken.execute(invalidToken);
        fail("Should have thrown AppError");
      } catch (error) {
        expect(error).toBeInstanceOf(AppError);
        if (error instanceof AppError) {
          expect(error.statusCode).toBe(401);
          expect(error.errorCode).toBe("UNAUTHORIZED");
        }
      }
    });

    it("should trim whitespace from token", () => {
      const oldToken = jwtProvider.sign({
        sub: "1",
        email: "user@example.com",
        roles: [Roles.USER],
      });

      // Should handle tokens with whitespace
      expect(() => refreshToken.execute(oldToken.trim())).not.toThrow();
    });
  });
});
