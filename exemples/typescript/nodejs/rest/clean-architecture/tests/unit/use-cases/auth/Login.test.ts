import * as bcrypt from "bcrypt";
import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { IUserRepository } from "../../../../src/domain/repositories/IUserRepository";
import { Login } from "../../../../src/application/use-cases/auth/Login";
import { User } from "../../../../src/domain/entities/User";
import { Roles } from "../../../../src/domain/entities/Role";
import { AppError } from "../../../../src/shared/errors/AppError";

describe("Login Use Case", () => {
  let login: Login;
  let mockUserRepository: jest.Mocked<IUserRepository>;

  beforeEach(() => {
    mockUserRepository = {
      create: jest.fn(),
      findById: jest.fn(),
      findByEmail: jest.fn(),
      findAll: jest.fn(),
      update: jest.fn(),
      updatePassword: jest.fn(),
      updateRoles: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
      existsByEmail: jest.fn(),
      updateLastLogin: jest.fn(),
    };

    login = new Login(mockUserRepository);
  });

  describe("execute", () => {
    it("should successfully login with valid credentials", async () => {
      const hashedPassword = await bcrypt.hash("SecurePassword123", 10);
      const mockUser = new User(
        1,
        "John Doe",
        "john@example.com",
        hashedPassword,
        [Roles.USER],
        true, // isActive - FIX: Always pass a boolean value
        new Date(),
        new Date()
      );

      mockUserRepository.findByEmail.mockResolvedValue(mockUser);
      mockUserRepository.updateLastLogin.mockResolvedValue(true);

      const result = await login.execute(
        "john@example.com",
        "SecurePassword123"
      );

      expect(result.success).toBe(true);
      expect(result.message).toBe("Login successful");
      expect(result.data).toHaveProperty("id", 1);
      expect(result.data).toHaveProperty("token");
      expect(result.data.email).toBe("john@example.com");
      expect(result.data).not.toHaveProperty("password");

      expect(mockUserRepository.findByEmail).toHaveBeenCalledWith(
        "john@example.com"
      );
      expect(mockUserRepository.updateLastLogin).toHaveBeenCalledWith(
        1,
        expect.any(Date)
      );
    });

    it("should throw AppError.validationError for missing email", async () => {
      await expect(login.execute("", "SecurePassword123")).rejects.toThrow(
        AppError
      );

      await expect(
        login.execute("", "SecurePassword123")
      ).rejects.toMatchObject({
        statusCode: 400,
        errorCode: "VALIDATION_ERROR",
      });

      expect(mockUserRepository.findByEmail).not.toHaveBeenCalled();
    });

    it("should throw AppError.validationError for empty email", async () => {
      await expect(
        login.execute("   ", "SecurePassword123")
      ).rejects.toMatchObject({
        statusCode: 400,
        errorCode: "VALIDATION_ERROR",
      });

      expect(mockUserRepository.findByEmail).not.toHaveBeenCalled();
    });

    it("should throw AppError.validationError for missing password", async () => {
      await expect(login.execute("john@example.com", "")).rejects.toThrow(
        AppError
      );

      await expect(login.execute("john@example.com", "")).rejects.toMatchObject(
        {
          statusCode: 400,
          errorCode: "VALIDATION_ERROR",
        }
      );

      expect(mockUserRepository.findByEmail).not.toHaveBeenCalled();
    });

    it("should throw AppError.unauthorized for non-existent user", async () => {
      mockUserRepository.findByEmail.mockResolvedValue(null);

      await expect(
        login.execute("nonexistent@example.com", "SecurePassword123")
      ).rejects.toMatchObject({
        statusCode: 401,
        errorCode: "UNAUTHORIZED",
      });

      expect(mockUserRepository.updateLastLogin).not.toHaveBeenCalled();
    });

    it("should throw AppError.unauthorized for wrong password", async () => {
      const hashedPassword = await bcrypt.hash("CorrectPassword123", 10);
      const mockUser = new User(
        1,
        "John Doe",
        "john@example.com",
        hashedPassword,
        [Roles.USER],
        true, // FIX: Always pass true/false, never undefined
        new Date(),
        new Date()
      );

      mockUserRepository.findByEmail.mockResolvedValue(mockUser);

      await expect(
        login.execute("john@example.com", "WrongPassword123")
      ).rejects.toMatchObject({
        statusCode: 401,
        errorCode: "UNAUTHORIZED",
      });

      expect(mockUserRepository.updateLastLogin).not.toHaveBeenCalled();
    });

    it("should throw AppError.unauthorized for deactivated user", async () => {
      const hashedPassword = await bcrypt.hash("SecurePassword123", 10);
      const mockUser = new User(
        1,
        "John Doe",
        "john@example.com",
        hashedPassword,
        [Roles.USER],
        false, // isActive = false - FIX: Explicitly set to false
        new Date(),
        new Date()
      );

      mockUserRepository.findByEmail.mockResolvedValue(mockUser);

      await expect(
        login.execute("john@example.com", "SecurePassword123")
      ).rejects.toMatchObject({
        statusCode: 401,
        errorCode: "UNAUTHORIZED",
      });

      expect(mockUserRepository.updateLastLogin).not.toHaveBeenCalled();
    });

    it("should normalize email to lowercase", async () => {
      const hashedPassword = await bcrypt.hash("SecurePassword123", 10);
      const mockUser = new User(
        1,
        "John Doe",
        "john@example.com",
        hashedPassword,
        [Roles.USER],
        true, // FIX: Always pass a boolean
        new Date(),
        new Date()
      );

      mockUserRepository.findByEmail.mockResolvedValue(mockUser);
      mockUserRepository.updateLastLogin.mockResolvedValue(true);

      await login.execute("  JOHN@EXAMPLE.COM  ", "SecurePassword123");

      expect(mockUserRepository.findByEmail).toHaveBeenCalledWith(
        "john@example.com"
      );
    });

    it("should update last login timestamp on successful login", async () => {
      const hashedPassword = await bcrypt.hash("SecurePassword123", 10);
      const mockUser = new User(
        1,
        "John Doe",
        "john@example.com",
        hashedPassword,
        [Roles.USER],
        true, // FIX: Always pass a boolean
        new Date(),
        new Date()
      );

      mockUserRepository.findByEmail.mockResolvedValue(mockUser);
      mockUserRepository.updateLastLogin.mockResolvedValue(true);

      await login.execute("john@example.com", "SecurePassword123");

      expect(mockUserRepository.updateLastLogin).toHaveBeenCalledWith(
        1,
        expect.any(Date)
      );
    });

    it("should return token with expiration time", async () => {
      const hashedPassword = await bcrypt.hash("SecurePassword123", 10);
      const mockUser = new User(
        1,
        "John Doe",
        "john@example.com",
        hashedPassword,
        [Roles.USER],
        true, // FIX: Always pass a boolean
        new Date(),
        new Date()
      );

      mockUserRepository.findByEmail.mockResolvedValue(mockUser);
      mockUserRepository.updateLastLogin.mockResolvedValue(true);

      const result = await login.execute(
        "john@example.com",
        "SecurePassword123"
      );

      expect(result.data.expiresIn).toBe(24 * 60 * 60); // 24 hours in seconds
      expect(result.data.token).toBeTruthy();
    });

    it("should handle case-insensitive email comparison", async () => {
      const hashedPassword = await bcrypt.hash("SecurePassword123", 10);
      const mockUser = new User(
        1,
        "John Doe",
        "john@example.com",
        hashedPassword,
        [Roles.USER],
        true,
        new Date(),
        new Date()
      );

      mockUserRepository.findByEmail.mockResolvedValue(mockUser);
      mockUserRepository.updateLastLogin.mockResolvedValue(true);

      const result = await login.execute(
        "JOHN@EXAMPLE.COM",
        "SecurePassword123"
      );

      expect(result.data.email).toBe("john@example.com");
    });

    it("should not call updateLastLogin on failed login", async () => {
      mockUserRepository.findByEmail.mockResolvedValue(null);

      try {
        await login.execute("test@example.com", "password");
      } catch {
        // Expected to throw
      }

      expect(mockUserRepository.updateLastLogin).not.toHaveBeenCalled();
    });
  });
});
