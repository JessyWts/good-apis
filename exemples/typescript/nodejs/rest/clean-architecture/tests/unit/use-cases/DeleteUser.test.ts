import { DeleteUser } from "../../../src/application/use-cases/DeleteUser";
import { IUserRepository } from "../../../src/domain/repositories/IUserRepository";
import { AppError } from "../../../src/shared/errors/AppError";
import { beforeEach, describe, expect, it, jest } from "@jest/globals";

/**
 * DeleteUser Use Case Unit Tests
 * Tests business logic without database dependencies
 */
describe("DeleteUser Use Case", () => {
  let deleteUser: DeleteUser;
  let mockUserRepository: jest.Mocked<IUserRepository>;

  beforeEach(() => {
    // Create mock repository
    mockUserRepository = {
      create: jest.fn(),
      findById: jest.fn(),
      findByEmail: jest.fn(),
      findAll: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
      existsByEmail: jest.fn(),
      updateLastLogin: jest.fn(),
      updatePassword: jest.fn(),
      updateRoles: jest.fn(),
    };

    // Create use case with mock repository
    deleteUser = new DeleteUser(mockUserRepository);
  });

  describe("execute", () => {
    it("should delete user successfully", async () => {
      // Arrange
      const userId = 1;
      mockUserRepository.findById.mockResolvedValue({
        id: userId,
        name: "John Doe",
        email: "john@example.com",
        password: "hashedPassword",
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any);
      mockUserRepository.delete.mockResolvedValue(true);

      // Act
      await deleteUser.execute(userId);

      // Assert
      expect(mockUserRepository.findById).toHaveBeenCalledWith(userId);
      expect(mockUserRepository.delete).toHaveBeenCalledWith(userId);
    });

    it("should throw AppError.badRequest when ID is invalid", async () => {
      // Act & Assert

      await expect(deleteUser.execute(0)).rejects.toThrow(AppError);
      await expect(deleteUser.execute(0)).rejects.toMatchObject({
        statusCode: 400,
        errorCode: "BAD_REQUEST",
      });

      // @ts-ignore
      await expect(deleteUser.execute("invalid")).rejects.toThrow(AppError);
      // @ts-ignore
      await expect(deleteUser.execute("invalid")).rejects.toMatchObject({
        statusCode: 400,
        errorCode: "BAD_REQUEST",
      });

      expect(mockUserRepository.findById).not.toHaveBeenCalled();
    });

    it("should throw AppError.badRequest when ID is negative", async () => {
      // Act & Assert
      await expect(deleteUser.execute(-1)).rejects.toThrow(AppError);
      await expect(deleteUser.execute(-1)).rejects.toMatchObject({
        statusCode: 400,
        errorCode: "BAD_REQUEST",
      });
    });

    it("should throw AppError.badRequest when ID is not integer", async () => {
      // Act & Assert
      await expect(deleteUser.execute(1.5)).rejects.toThrow(AppError);
      await expect(deleteUser.execute(1.5)).rejects.toMatchObject({
        statusCode: 400,
        errorCode: "BAD_REQUEST",
      });
    });

    it("should throw AppError.notFound when user does not exist", async () => {
      // Arrange
      const userId = 99999;
      mockUserRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(deleteUser.execute(userId)).rejects.toThrow(AppError);
      await expect(deleteUser.execute(userId)).rejects.toMatchObject({
        statusCode: 404,
        errorCode: "NOT_FOUND",
      });
      expect(mockUserRepository.delete).not.toHaveBeenCalled();
    });

    it("should throw AppError.internal when repository delete fails", async () => {
      // Arrange
      const userId = 1;
      mockUserRepository.findById.mockResolvedValue({
        id: userId,
        name: "John Doe",
        email: "john@example.com",
        password: "hashedPassword",
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any);
      // Simulate deletion failure (returns false or throws)
      mockUserRepository.delete.mockResolvedValue(false);

      // Act & Assert
      await expect(deleteUser.execute(userId)).rejects.toThrow(AppError);
      await expect(deleteUser.execute(userId)).rejects.toMatchObject({
        statusCode: 500,
        errorCode: "INTERNAL_SERVER_ERROR",
      });
    });

    it("should throw when repository throws an error", async () => {
      // Arrange
      const userId = 1;
      const dbError = new Error("Database connection failed");
      mockUserRepository.findById.mockRejectedValue(dbError);

      // Act & Assert
      await expect(deleteUser.execute(userId)).rejects.toThrow(
        "Database connection failed"
      );
      expect(mockUserRepository.delete).not.toHaveBeenCalled();
    });

    it("should handle repository delete throwing an error", async () => {
      // Arrange
      const userId = 1;
      mockUserRepository.findById.mockResolvedValue({
        id: userId,
        name: "John Doe",
        email: "john@example.com",
        password: "hashedPassword",
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any);
      const dbError = new Error("Delete operation failed");
      mockUserRepository.delete.mockRejectedValue(dbError);

      // Act & Assert
      await expect(deleteUser.execute(userId)).rejects.toThrow(
        "Delete operation failed"
      );
    });
  });
});
