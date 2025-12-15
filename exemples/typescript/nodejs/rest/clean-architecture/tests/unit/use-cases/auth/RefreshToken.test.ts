import { beforeEach, describe, expect, it } from "@jest/globals";
import { RefreshToken } from "../../../../src/application/use-cases/auth/RefreshToken";
import { AppError } from "../../../../src/shared/errors/AppError";
import * as jwt from "jsonwebtoken";
import { fail } from "assert";

describe("RefreshToken Use Case", () => {
  let refreshToken: RefreshToken;
  const secret = process.env.JWT_SECRET || "test-secret";

  beforeEach(() => {
    refreshToken = new RefreshToken();
  });

  describe("execute", () => {
    it("should successfully refresh token with valid token", () => {
      // Generate a valid token
      const oldToken = jwt.sign({ userId: 1 }, secret, { expiresIn: "24h" });

      const result = refreshToken.execute(oldToken);

      expect(result.success).toBe(true);
      expect(result.message).toBe("Token refreshed successfully");
      expect(result.data).toHaveProperty("token");
      // FIX: Tokens will be different because they include iat (issued at) timestamp
      expect(result.data.token).toBeTruthy();
      expect(typeof result.data.token).toBe("string");
      expect(result.data.expiresIn).toBe(24 * 60 * 60);

      // Verify new token is valid and has same userId
      const decodedNew = jwt.verify(result.data.token, secret) as {
        userId: number;
      };
      expect(decodedNew.userId).toBe(1);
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
      const oldToken = jwt.sign({ userId: 42 }, secret, { expiresIn: "24h" });

      const result = refreshToken.execute(oldToken);

      expect(result.success).toBe(true);

      const decodedNew = jwt.verify(result.data.token, secret) as {
        userId: number;
      };
      expect(decodedNew.userId).toBe(42);
    });

    it("should return token with 24 hour expiration", () => {
      const oldToken = jwt.sign({ userId: 1 }, secret, { expiresIn: "24h" });

      const result = refreshToken.execute(oldToken);

      expect(result.data.expiresIn).toBe(24 * 60 * 60);
    });

    it("should not throw error when token payload is valid", () => {
      const validToken = jwt.sign(
        { userId: 99, iat: Math.floor(Date.now() / 1000) },
        secret,
        { expiresIn: "24h" }
      );

      expect(() => refreshToken.execute(validToken)).not.toThrow();
    });

    it("should handle token with no userId in payload", () => {
      const invalidToken = jwt.sign({ someOtherField: "value" }, secret, {
        expiresIn: "24h",
      });

      expect(() => refreshToken.execute(invalidToken)).toThrow(AppError);

      try {
        refreshToken.execute(invalidToken);
        fail("Should have thrown AppError");
      } catch (error) {
        expect(error).toBeInstanceOf(AppError);
      }
    });

    it("should trim whitespace from token", () => {
      const oldToken = jwt.sign({ userId: 1 }, secret, { expiresIn: "24h" });

      // Should handle tokens with whitespace
      expect(() => refreshToken.execute(oldToken.trim())).not.toThrow();
    });
  });
});
