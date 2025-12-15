import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from "@jest/globals";
import {
  JwtProvider,
  JwtPayload,
} from "../../../src/shared/security/JwtProvider";
import { AppError } from "../../../src/shared/errors/AppError";
import { Roles } from "../../../src/domain/entities/Role";

describe("JwtProvider", () => {
  let jwtProvider: JwtProvider;
  const testSecret = "test-secret-key-min-32-chars-long";
  const testExpiresIn = "1h";

  const validPayload: Omit<JwtPayload, "iat" | "exp"> = {
    sub: "1",
    email: "test@example.com",
    roles: [Roles.USER],
  };

  beforeEach(() => {
    jwtProvider = new JwtProvider(testSecret, testExpiresIn);
    jest.clearAllMocks();
  });

  afterEach(() => {
    // Assurez-vous que les vrais timers sont toujours restaurés après chaque test.
    jest.useRealTimers();
    jest.clearAllMocks();
  });

  describe("sign", () => {
    it("should generate a valid JWT token", () => {
      const result = jwtProvider.sign(validPayload);

      expect(result).toBeDefined();
      expect(typeof result).toBe("string");
      expect(result.split(".")).toHaveLength(3);
    });

    it("should include payload data in token", () => {
      const token = jwtProvider.sign(validPayload);
      const decoded = jwtProvider.decode(token);

      expect(decoded).toEqual(
        expect.objectContaining({
          sub: validPayload.sub,
          email: validPayload.email,
          roles: validPayload.roles,
        })
      );
    });

    it("should sign token with multiple roles", () => {
      const payload: Omit<JwtPayload, "iat" | "exp"> = {
        ...validPayload,
        roles: [Roles.USER, Roles.ADMIN],
      };

      const token = jwtProvider.sign(payload);
      const decoded = jwtProvider.decode(token);

      expect(decoded?.roles).toEqual(["USER", "ADMIN"]);
    });
  });

  describe("verify", () => {
    it("should verify a valid token", () => {
      const token = jwtProvider.sign(validPayload);
      const decoded = jwtProvider.verify(token);

      expect(decoded.sub).toBe(validPayload.sub);
      expect(decoded.email).toBe(validPayload.email);
      expect(decoded.roles).toEqual(validPayload.roles);
    });

    it("should throw AppError.unauthorized for invalid token", () => {
      const invalidToken = "invalid.token.here";

      expect(() => jwtProvider.verify(invalidToken)).toThrow(AppError);
      expect(() => jwtProvider.verify(invalidToken)).toThrow(
        expect.objectContaining({
          statusCode: 401,
          errorCode: "UNAUTHORIZED",
        })
      );
    });

    it("should throw AppError.unauthorized for tampered token", () => {
      const token = jwtProvider.sign(validPayload);
      const tamperedToken = token.slice(0, -10) + "tampered!!";

      expect(() => jwtProvider.verify(tamperedToken)).toThrow(AppError);
      expect(() => jwtProvider.verify(tamperedToken)).toThrow(
        expect.objectContaining({
          statusCode: 401,
          errorCode: "UNAUTHORIZED",
        })
      );
    });

    it("should throw AppError.unauthorized for empty token", () => {
      expect(() => jwtProvider.verify("")).toThrow(AppError);
      expect(() => jwtProvider.verify("")).toThrow(
        expect.objectContaining({
          statusCode: 401,
          errorCode: "UNAUTHORIZED",
        })
      );
    });

    it("should throw AppError.unauthorized with correct message for expired token", () => {
      // Enable fake timer
      jest.useFakeTimers();

      // Create a token that expires immediately
      const expiredJwtProvider = new JwtProvider(testSecret, "0s");
      const token = expiredJwtProvider.sign(validPayload);

      // Advance time by 100ms to ensure token is expired
      jest.advanceTimersByTime(100);

      // Wait 100ms to ensure token is expired
      expect(() => jwtProvider.verify(token)).toThrow(AppError);
      expect(() => jwtProvider.verify(token)).toThrow(
        expect.objectContaining({
          statusCode: 401,
          errorCode: "UNAUTHORIZED",
        })
      );
      jest.useRealTimers();
    });
  });

  describe("decode", () => {
    it("should decode a valid token without verification", () => {
      const token = jwtProvider.sign(validPayload);
      const decoded = jwtProvider.decode(token);

      expect(decoded).toBeDefined();
      expect(decoded?.sub).toBe(validPayload.sub);
      expect(decoded?.email).toBe(validPayload.email);
    });

    it("should return null for invalid token", () => {
      const decoded = jwtProvider.decode("invalid.token");

      expect(decoded).toBeNull();
    });

    it("should return null for empty string", () => {
      const decoded = jwtProvider.decode("");

      expect(decoded).toBeNull();
    });

    it("should decode expired token without throwing error", () => {
      const expiredJwtProvider = new JwtProvider(testSecret, "0s");
      const token = expiredJwtProvider.sign(validPayload);

      // decode should not throw, even for expired token
      const decoded = jwtProvider.decode(token);

      expect(decoded).toBeDefined();
      expect(decoded?.sub).toBe(validPayload.sub);
    });
  });

  describe("constructor", () => {
    it("should use provided secret and expiresIn", () => {
      const customProvider = new JwtProvider("custom-secret", "24h");
      const token = customProvider.sign(validPayload);

      expect(token).toBeDefined();
      expect(typeof token).toBe("string");
    });

    it("should use environment variables if not provided", () => {
      process.env.JWT_SECRET = "env-secret-key-min-32-chars-long!!!!";
      process.env.JWT_EXPIRES_IN = "2h";

      const envProvider = new JwtProvider();
      const token = envProvider.sign(validPayload);

      expect(token).toBeDefined();
      expect(typeof token).toBe("string");
    });

    it("should use defaults if no secret provided and env empty", () => {
      delete process.env.JWT_SECRET;
      delete process.env.JWT_EXPIRES_IN;

      const defaultProvider = new JwtProvider();
      const token = defaultProvider.sign(validPayload);

      // Should work with default secret
      expect(token).toBeDefined();
    });
  });
});
