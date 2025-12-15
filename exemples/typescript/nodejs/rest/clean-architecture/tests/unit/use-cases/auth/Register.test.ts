import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { AppError } from "../../../../src/shared/errors/AppError";
import { IUserRepository } from "../../../../src/domain/repositories/IUserRepository";
import { Register } from "../../../../src/application/use-cases/auth/Register";
import { User } from "../../../../src/domain/entities/User";
import { Roles } from "../../../../src/domain/entities/Role";

describe("Register Use Case", () => {
  let register: Register;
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

    register = new Register(mockUserRepository);
  });

  describe("execute", () => {
    it("should successfully register a new user", async () => {
      const registerDto = {
        name: "John Doe",
        email: "john@example.com",
        password: "SecurePassword123",
      };

      const mockUser = new User(
        1,
        "John Doe",
        "john@example.com",
        "hashedPassword",
        [Roles.USER],
        true,
        new Date(),
        new Date()
      );

      mockUserRepository.findByEmail.mockResolvedValue(null);
      mockUserRepository.create.mockResolvedValue(mockUser);

      const result = await register.execute(
        registerDto.name,
        registerDto.email,
        registerDto.password
      );

      expect(result.success).toBe(true);
      expect(result.message).toBe("User registered successfully");
      expect(result.data).toHaveProperty("id");
      expect(result.data).toHaveProperty("token");
      expect(result.data.email).toBe(registerDto.email);
      expect(result.data).not.toHaveProperty("password");

      expect(mockUserRepository.findByEmail).toHaveBeenCalledWith(
        "john@example.com"
      );
      expect(mockUserRepository.create).toHaveBeenCalled();
    });

    it("should throw AppError.validationError for empty name", async () => {
      await expect(
        register.execute("   ", "john@example.com", "SecurePassword123")
      ).rejects.toThrow(AppError);
      await expect(
        register.execute("   ", "john@example.com", "SecurePassword123")
      ).rejects.toMatchObject({
        statusCode: 400,
        errorCode: "VALIDATION_ERROR",
      });

      expect(mockUserRepository.findByEmail).not.toHaveBeenCalled();
    });

    it("should throw AppError.validationError for missing name", async () => {
      await expect(
        register.execute("", "john@example.com", "SecurePassword123")
      ).rejects.toThrow(AppError);
      await expect(
        register.execute("", "john@example.com", "SecurePassword123")
      ).rejects.toMatchObject({
        statusCode: 400,
        errorCode: "VALIDATION_ERROR",
        message: expect.stringContaining("Name"),
      });
    });

    it("should throw AppError.validationError for name exceeding 255 characters", async () => {
      const longName = "a".repeat(256);

      await expect(
        register.execute(longName, "john@example.com", "SecurePassword123")
      ).rejects.toMatchObject({
        statusCode: 400,
        errorCode: "VALIDATION_ERROR",
        message: expect.stringContaining("255 characters"),
      });
    });

    it("should throw AppError.validationError for empty email", async () => {
      await expect(
        register.execute("John Doe", "   ", "SecurePassword123")
      ).rejects.toThrow(AppError);
      await expect(
        register.execute("John Doe", "   ", "SecurePassword123")
      ).rejects.toMatchObject({
        statusCode: 400,
        errorCode: "VALIDATION_ERROR",
        message: expect.stringContaining("Email"),
      });
    });

    it("should throw AppError.validationError for invalid email format", async () => {
      await expect(
        register.execute("John Doe", "invalid-email", "SecurePassword123")
      ).rejects.toMatchObject({
        statusCode: 400,
        errorCode: "VALIDATION_ERROR",
        message: expect.stringContaining("email"),
      });

      expect(mockUserRepository.findByEmail).not.toHaveBeenCalled();
    });

    it("should throw AppError.validationError for missing password", async () => {
      mockUserRepository.findByEmail.mockResolvedValue(null);

      await expect(
        register.execute("John Doe", "john@example.com", "")
      ).rejects.toMatchObject({
        statusCode: 400,
        errorCode: "VALIDATION_ERROR",
        message: expect.stringContaining("Password"),
      });

      expect(mockUserRepository.create).not.toHaveBeenCalled();
    });

    it("should throw AppError.validationError for short password", async () => {
      mockUserRepository.findByEmail.mockResolvedValue(null);

      await expect(
        register.execute("John Doe", "john@example.com", "Short1")
      ).rejects.toMatchObject({
        statusCode: 400,
        errorCode: "VALIDATION_ERROR",
        message: expect.stringContaining("at least 8 characters"),
      });

      expect(mockUserRepository.create).not.toHaveBeenCalled();
    });

    it("should throw AppError.conflict when email already exists", async () => {
      const existingUser = new User(
        1,
        "Existing User",
        "john@example.com",
        "hashedPassword",
        [Roles.USER],
        true,
        new Date(),
        new Date()
      );

      mockUserRepository.findByEmail.mockResolvedValue(existingUser);

      await expect(
        register.execute("John Doe", "john@example.com", "SecurePassword123")
      ).rejects.toMatchObject({
        statusCode: 409,
        errorCode: "CONFLICT",
      });

      expect(mockUserRepository.create).not.toHaveBeenCalled();
    });

    it("should normalize email to lowercase", async () => {
      const mockUser = new User(
        1,
        "John Doe",
        "john@example.com",
        "hashedPassword",
        [Roles.USER],
        true,
        new Date(),
        new Date()
      );

      mockUserRepository.findByEmail.mockResolvedValue(null);
      mockUserRepository.create.mockResolvedValue(mockUser);

      await register.execute(
        "John Doe",
        "  JOHN@EXAMPLE.COM  ",
        "SecurePassword123"
      );

      expect(mockUserRepository.findByEmail).toHaveBeenCalledWith(
        "john@example.com"
      );
      const createCall = mockUserRepository.create.mock.calls[0][0];
      expect(createCall.email).toBe("john@example.com");
    });

    it("should trim name whitespace", async () => {
      const mockUser = new User(
        1,
        "John Doe",
        "john@example.com",
        "hashedPassword",
        [Roles.USER],
        true,
        new Date(),
        new Date()
      );

      mockUserRepository.findByEmail.mockResolvedValue(null);
      mockUserRepository.create.mockResolvedValue(mockUser);

      await register.execute(
        "  John Doe  ",
        "john@example.com",
        "SecurePassword123"
      );

      const createCall = mockUserRepository.create.mock.calls[0][0];
      expect(createCall.name).toBe("John Doe");
    });

    it("should hash password before storing", async () => {
      const mockUser = new User(
        1,
        "John Doe",
        "john@example.com",
        "hashedPassword",
        [Roles.USER],
        true,
        new Date(),
        new Date()
      );

      mockUserRepository.findByEmail.mockResolvedValue(null);
      mockUserRepository.create.mockResolvedValue(mockUser);

      await register.execute(
        "John Doe",
        "john@example.com",
        "SecurePassword123"
      );

      const createCall = mockUserRepository.create.mock.calls[0][0];
      expect(createCall.password).not.toBe("SecurePassword123");
      expect(createCall.password).toMatch(/^\$2[ab]\$\d{2}\$/); // bcrypt hash pattern
    });

    it("should set default role to USER", async () => {
      const mockUser = new User(
        1,
        "John Doe",
        "john@example.com",
        "hashedPassword",
        [Roles.USER],
        true,
        new Date(),
        new Date()
      );

      mockUserRepository.findByEmail.mockResolvedValue(null);
      mockUserRepository.create.mockResolvedValue(mockUser);

      await register.execute(
        "John Doe",
        "john@example.com",
        "SecurePassword123"
      );

      const createCall = mockUserRepository.create.mock.calls[0][0];
      expect(createCall.roles).toContain(Roles.USER);
    });

    it("should return token with expiration time", async () => {
      const mockUser = new User(
        1,
        "John Doe",
        "john@example.com",
        "hashedPassword",
        [Roles.USER],
        true,
        new Date(),
        new Date()
      );

      mockUserRepository.findByEmail.mockResolvedValue(null);
      mockUserRepository.create.mockResolvedValue(mockUser);

      const result = await register.execute(
        "John Doe",
        "john@example.com",
        "SecurePassword123"
      );

      expect(result.data.expiresIn).toBe(24 * 60 * 60); // 24 hours in seconds
      expect(result.data.token).toBeTruthy();
    });
  });
});
