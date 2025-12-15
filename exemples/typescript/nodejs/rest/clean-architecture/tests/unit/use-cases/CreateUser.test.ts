import { beforeEach, describe, expect, it, jest } from "@jest/globals";

import { CreateUser } from "../../../src/application/use-cases/CreateUser";
import { IUserRepository } from "../../../src/domain/repositories/IUserRepository";
import { User } from "../../../src/domain/entities/User";
import { AppError } from "../../../src/shared/errors/AppError";
import { Roles } from "../../../src/domain/entities/Role";

/**
 * CreateUser Use Case Unit Tests
 * Tests business logic without database dependencies
 */
describe("CreateUser Use Case", () => {
  let createUser: CreateUser;
  let mockUserRepository: jest.Mocked<IUserRepository>;

  beforeEach(() => {
    // Create mock repository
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

    // Create use case with mock repository
    createUser = new CreateUser(mockUserRepository);
  });

  describe("execute", () => {
    it("should create a new user successfully", async () => {
      // Arrange
      const createUserDto = {
        name: "John Doe",
        email: "john@example.com",
        password: "password123",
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

      // Act
      const result = await createUser.execute(createUserDto);

      // Assert
      expect(mockUserRepository.findByEmail).toHaveBeenCalledWith(
        "john@example.com"
      );
      expect(mockUserRepository.create).toHaveBeenCalled();
      expect(result).toEqual({
        id: 1,
        name: "John Doe",
        email: "john@example.com",
        createdAt: mockUser.createdAt,
        updatedAt: mockUser.updatedAt,
      });
      expect(result).not.toHaveProperty("password");
    });

    it("should throw AppError.conflict when email already exists", async () => {
      // Arrange
      const createUserDto = {
        name: "John Doe",
        email: "existing@example.com",
        password: "password123",
      };

      const existingUser = new User(
        1,
        "Existing User",
        "existing@example.com",
        "hashedPassword",
        [Roles.USER],
        true,
        new Date(),
        new Date()
      );

      mockUserRepository.findByEmail.mockResolvedValue(existingUser);

      // Act & Assert
      await expect(createUser.execute(createUserDto)).rejects.toThrow(AppError);
      await expect(createUser.execute(createUserDto)).rejects.toMatchObject({
        statusCode: 409,
        errorCode: "CONFLICT",
      });
      expect(mockUserRepository.create).not.toHaveBeenCalled();
    });

    it("should hash password before storing", async () => {
      // Arrange
      const createUserDto = {
        name: "John Doe",
        email: "john@example.com",
        password: "plainPassword",
      };

      mockUserRepository.findByEmail.mockResolvedValue(null);
      mockUserRepository.create.mockImplementation(async (user: any) => {
        return new User(
          1,
          user.name,
          user.email,
          user.password,
          [Roles.USER],
          true,
          new Date(),
          new Date()
        );
      });

      // Act
      await createUser.execute(createUserDto);

      // Assert
      const createCall = mockUserRepository.create.mock.calls[0][0];
      expect(createCall.password).not.toBe("plainPassword");
      expect(createCall.password).toMatch(/^\$2[ab]\$\d{2}\$/); // bcrypt hash pattern
    });

    it("should trim and lowercase email", async () => {
      // Arrange
      const createUserDto = {
        name: "John Doe",
        email: "  JOHN@EXAMPLE.COM  ",
        password: "password123",
      };

      mockUserRepository.findByEmail.mockResolvedValue(null);
      mockUserRepository.create.mockResolvedValue(
        new User(
          1,
          "John Doe",
          "john@example.com",
          "hashedPassword",
          [Roles.USER],
          true,
          new Date(),
          new Date()
        )
      );

      // Act
      await createUser.execute(createUserDto);

      // Assert
      expect(mockUserRepository.findByEmail).toHaveBeenCalledWith(
        "  JOHN@EXAMPLE.COM  "
      );
      const createCall = mockUserRepository.create.mock.calls[0][0];
      expect(createCall.email).toBe("john@example.com");
    });

    it("should throw AppError.validationError for empty name", async () => {
      const createUserDto = {
        name: "   ",
        email: "toto@mail.fr",
        password: "password123",
      };

      await expect(createUser.execute(createUserDto)).rejects.toThrow(AppError);
      await expect(createUser.execute(createUserDto)).rejects.toMatchObject({
        statusCode: 400,
        errorCode: "VALIDATION_ERROR",
      });
    });

    // User name cannot exceed 255 characters
    it("should throw AppError.validationError for invalid email", async () => {
      const createUserDto = {
        name: "John Doe",
        email: "invalid-email",
        password: "password123",
      };

      await expect(createUser.execute(createUserDto)).rejects.toThrow(AppError);
      await expect(createUser.execute(createUserDto)).rejects.toMatchObject({
        statusCode: 400,
        errorCode: "VALIDATION_ERROR",
      });
    });

    // Invalid email format
    it("should throw AppError.validationError for empty email", async () => {
      const createUserDto = {
        name: "John Doe",
        email: "   ",
        password: "password123",
      };

      await expect(createUser.execute(createUserDto)).rejects.toThrow(AppError);
      await expect(createUser.execute(createUserDto)).rejects.toMatchObject({
        statusCode: 400,
        errorCode: "VALIDATION_ERROR",
      });
    });

    it("should throw AppError.validationError for short password", async () => {
      const createUserDto = {
        name: "John Doe",
        email: "tati@gmail.fr",
        password: "short",
      };

      await expect(createUser.execute(createUserDto)).rejects.toThrow(AppError);
      await expect(createUser.execute(createUserDto)).rejects.toMatchObject({
        statusCode: 400,
        errorCode: "VALIDATION_ERROR",
      });
    });
  });
});
