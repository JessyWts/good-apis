import { beforeEach, describe, expect, jest, it } from "@jest/globals";
import { GetUser } from "../../../src/application/use-cases/GetUser";
import { IUserRepository } from "../../../src/domain/repositories/IUserRepository";
import { AppError } from "../../../src/shared/errors/AppError";

/**
 * GetUser Use Case Unit Tests
 * Tests business logic without database dependencies
 */
describe("GetUser Use Case", () => {
  let getUser: GetUser;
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
    getUser = new GetUser(mockUserRepository);
  });

  describe("execute", () => {
    it("should retrieve user successfully", async () => {
      // Arrange
      const userId = 1;
      const mockUser = {
        id: userId,
        name: "John Doe",
        email: "john@example.com",
        password: "hashedPassword",
        createdAt: new Date(),
        updatedAt: new Date(),
        toPublic: jest.fn().mockReturnValue({
          id: userId,
          name: "John Doe",
          email: "john@example.com",
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      };
      mockUserRepository.findById.mockResolvedValue(mockUser as any);

      // Act
      const result = await getUser.execute(userId);

      // Assert
      expect(mockUserRepository.findById).toHaveBeenCalledWith(userId);
      expect(mockUser.toPublic).toHaveBeenCalled();
      expect(result).toEqual({
        id: userId,
        name: "John Doe",
        email: "john@example.com",
        createdAt: expect.any(Date),
        updatedAt: expect.any(Date),
      });
      expect(result).not.toHaveProperty("password");
    });

    it("should throw AppError.badRequest when ID is zero", async () => {
      // Act & Assert
      await expect(getUser.execute(0)).rejects.toThrow(AppError);
      await expect(getUser.execute(0)).rejects.toMatchObject({
        statusCode: 400,
        errorCode: "BAD_REQUEST",
      });
      expect(mockUserRepository.findById).not.toHaveBeenCalled();
    });

    it("should throw AppError.badRequest when ID is negative", async () => {
      // Act & Assert
      await expect(getUser.execute(-5)).rejects.toThrow(AppError);
      await expect(getUser.execute(-5)).rejects.toMatchObject({
        statusCode: 400,
        errorCode: "BAD_REQUEST",
      });
    });

    it("should throw AppError.badRequest when ID is not integer", async () => {
      // Act & Assert
      await expect(getUser.execute(1.5)).rejects.toThrow(AppError);
      await expect(getUser.execute(1.5)).rejects.toMatchObject({
        statusCode: 400,
        errorCode: "BAD_REQUEST",
      });
    });

    it("should throw AppError.badRequest when ID is null or undefined", async () => {
      // Act & Assert
      await expect(getUser.execute(null as any)).rejects.toThrow(AppError);
      await expect(getUser.execute(undefined as any)).rejects.toThrow(AppError);
    });

    it("should throw AppError.notFound when user does not exist", async () => {
      // Arrange
      const userId = 99999;
      mockUserRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(getUser.execute(userId)).rejects.toThrow(AppError);
      await expect(getUser.execute(userId)).rejects.toMatchObject({
        statusCode: 404,
        errorCode: "NOT_FOUND",
      });
      expect(mockUserRepository.findById).toHaveBeenCalledWith(userId);
    });

    it("should throw when repository throws an error", async () => {
      // Arrange
      const userId = 1;
      const dbError = new Error("Database connection failed");
      mockUserRepository.findById.mockRejectedValue(dbError);

      // Act & Assert
      await expect(getUser.execute(userId)).rejects.toThrow(
        "Database connection failed"
      );
    });

    it("should sanitize user data (no password exposed)", async () => {
      // Arrange
      const userId = 1;
      const mockUser = {
        id: userId,
        name: "John Doe",
        email: "john@example.com",
        password: "hashedPassword",
        createdAt: new Date(),
        updatedAt: new Date(),
        toPublic: jest.fn().mockReturnValue({
          id: userId,
          name: "John Doe",
          email: "john@example.com",
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      };
      mockUserRepository.findById.mockResolvedValue(mockUser as any);

      // Act
      const result = await getUser.execute(userId);

      // Assert
      expect(result).not.toHaveProperty("password");
      expect(mockUser.toPublic).toHaveBeenCalled();
    });

    it("should return user with correct data structure", async () => {
      // Arrange
      const userId = 1;
      const now = new Date();
      const mockUser = {
        id: userId,
        name: "Jane Smith",
        email: "jane@example.com",
        password: "hashedPassword",
        createdAt: now,
        updatedAt: now,
        toPublic: jest.fn().mockReturnValue({
          id: userId,
          name: "Jane Smith",
          email: "jane@example.com",
          createdAt: now,
          updatedAt: now,
        }),
      };
      mockUserRepository.findById.mockResolvedValue(mockUser as any);

      // Act
      const result = await getUser.execute(userId);

      // Assert
      expect(result).toHaveProperty("id", userId);
      expect(result).toHaveProperty("name", "Jane Smith");
      expect(result).toHaveProperty("email", "jane@example.com");
      expect(result).toHaveProperty("createdAt");
      expect(result).toHaveProperty("updatedAt");
    });
  });
});
