import { beforeEach, describe, expect, jest, it } from "@jest/globals";
import { UpdateUser } from "../../../src/application/use-cases/UpdateUser";
import { IUserRepository } from "../../../src/domain/repositories/IUserRepository";
import { AppError } from "../../../src/shared/errors/AppError";

/**
 * UpdateUser Use Case Unit Tests
 * Tests business logic without database dependencies
 */
describe("UpdateUser Use Case", () => {
  let updateUser: UpdateUser;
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
    updateUser = new UpdateUser(mockUserRepository);
  });

  describe("execute", () => {
    it("should update user successfully with name only", async () => {
      // Arrange
      const userId = 1;
      const updateData = { name: "Jane Doe" };
      const mockUser = {
        id: userId,
        name: "John Doe",
        email: "john@example.com",
        password: "hashedPassword",
        createdAt: new Date(),
        updatedAt: new Date(),
        canUpdate: jest.fn().mockReturnValue(true),
        toPublic: jest.fn().mockReturnValue({
          id: userId,
          name: "Jane Doe",
          email: "john@example.com",
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      };
      mockUserRepository.findById.mockResolvedValue(mockUser as any);
      mockUserRepository.findByEmail.mockResolvedValue(null);
      mockUserRepository.update.mockResolvedValue(mockUser as any);

      // Act
      const result = await updateUser.execute(userId, updateData);

      // Assert
      expect(mockUserRepository.findById).toHaveBeenCalledWith(userId);
      expect(mockUser.canUpdate).toHaveBeenCalledWith("Jane Doe", undefined);
      expect(mockUserRepository.update).toHaveBeenCalled();
      expect(result.name).toBe("Jane Doe");
      expect(result).not.toHaveProperty("password");
    });

    it("should update user successfully with email only", async () => {
      // Arrange
      const userId = 1;
      const updateData = { email: "newemail@example.com" };
      const mockUser = {
        id: userId,
        name: "John Doe",
        email: "john@example.com",
        password: "hashedPassword",
        createdAt: new Date(),
        updatedAt: new Date(),
        canUpdate: jest.fn().mockReturnValue(true),
        toPublic: jest.fn().mockReturnValue({
          id: userId,
          name: "John Doe",
          email: "newemail@example.com",
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      };
      mockUserRepository.findById.mockResolvedValue(mockUser as any);
      mockUserRepository.findByEmail.mockResolvedValue(null);
      mockUserRepository.update.mockResolvedValue(mockUser as any);

      // Act
      const result = await updateUser.execute(userId, updateData);

      // Assert
      expect(mockUserRepository.findById).toHaveBeenCalledWith(userId);
      expect(mockUserRepository.findByEmail).toHaveBeenCalledWith(
        "newemail@example.com"
      );
      expect(mockUserRepository.update).toHaveBeenCalled();
      expect(result.email).toBe("newemail@example.com");
    });

    it("should update user with multiple fields", async () => {
      // Arrange
      const userId = 1;
      const updateData = { name: "Jane Smith", email: "jane@example.com" };
      const mockUser = {
        id: userId,
        name: "John Doe",
        email: "john@example.com",
        password: "hashedPassword",
        createdAt: new Date(),
        updatedAt: new Date(),
        canUpdate: jest.fn().mockReturnValue(true),
        toPublic: jest.fn().mockReturnValue({
          id: userId,
          name: "Jane Smith",
          email: "jane@example.com",
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      };
      mockUserRepository.findById.mockResolvedValue(mockUser as any);
      mockUserRepository.findByEmail.mockResolvedValue(null);
      mockUserRepository.update.mockResolvedValue(mockUser as any);

      // Act
      const result = await updateUser.execute(userId, updateData);

      // Assert
      expect(mockUserRepository.findById).toHaveBeenCalledWith(userId);
      expect(mockUserRepository.findByEmail).toHaveBeenCalledWith(
        "jane@example.com"
      );
      expect(mockUser.canUpdate).toHaveBeenCalledWith(
        "Jane Smith",
        "jane@example.com"
      );
      expect(result.name).toBe("Jane Smith");
      expect(result.email).toBe("jane@example.com");
    });

    it("should throw AppError.badRequest when ID is invalid", async () => {
      // Act & Assert
      await expect(updateUser.execute(0, { name: "Test" })).rejects.toThrow(
        AppError
      );
      await expect(
        updateUser.execute(0, { name: "Test" })
      ).rejects.toMatchObject({
        statusCode: 400,
        errorCode: "BAD_REQUEST",
      });
      expect(mockUserRepository.findById).not.toHaveBeenCalled();
    });

    it("should throw AppError.badRequest when ID is negative", async () => {
      // Act & Assert
      await expect(updateUser.execute(-1, { name: "Test" })).rejects.toThrow(
        AppError
      );
      await expect(
        updateUser.execute(-1, { name: "Test" })
      ).rejects.toMatchObject({
        statusCode: 400,
        errorCode: "BAD_REQUEST",
      });
    });

    it("should throw AppError.badRequest when ID is not integer", async () => {
      // Act & Assert
      await expect(updateUser.execute(1.5, { name: "Test" })).rejects.toThrow(
        AppError
      );
      await expect(
        updateUser.execute(1.5, { name: "Test" })
      ).rejects.toMatchObject({
        statusCode: 400,
        errorCode: "BAD_REQUEST",
      });
    });

    it("should throw AppError.badRequest when update data is empty", async () => {
      // Arrange
      const userId = 1;
      const mockUser = {
        id: userId,
        name: "John Doe",
        email: "john@example.com",
        password: "hashedPassword",
        createdAt: new Date(),
        updatedAt: new Date(),
        canUpdate: jest.fn().mockReturnValue(false),
      };
      mockUserRepository.findById.mockResolvedValue(mockUser as any);

      // Act & Assert
      await expect(updateUser.execute(userId, {})).rejects.toThrow(AppError);
      await expect(updateUser.execute(userId, {})).rejects.toMatchObject({
        statusCode: 400,
        errorCode: "BAD_REQUEST",
      });
      expect(mockUserRepository.update).not.toHaveBeenCalled();
    });

    it("should throw AppError.notFound when user does not exist", async () => {
      // Arrange
      const userId = 99999;
      mockUserRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(
        updateUser.execute(userId, { name: "Test" })
      ).rejects.toThrow(AppError);
      await expect(
        updateUser.execute(userId, { name: "Test" })
      ).rejects.toMatchObject({
        statusCode: 404,
        errorCode: "NOT_FOUND",
      });
      expect(mockUserRepository.findByEmail).not.toHaveBeenCalled();
      expect(mockUserRepository.update).not.toHaveBeenCalled();
    });

    it("should throw AppError.conflict when email already exists (taken by another user)", async () => {
      // Arrange
      const userId = 1;
      const updateData = { email: "existing@example.com" };
      const mockUser = {
        id: userId,
        name: "John Doe",
        email: "john@example.com",
        password: "hashedPassword",
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      const existingUser = {
        id: 2,
        name: "Other User",
        email: "existing@example.com",
        password: "hashedPassword",
      };
      mockUserRepository.findById.mockResolvedValue(mockUser as any);
      mockUserRepository.findByEmail.mockResolvedValue(existingUser as any);

      // Act & Assert
      await expect(updateUser.execute(userId, updateData)).rejects.toThrow(
        AppError
      );
      await expect(
        updateUser.execute(userId, updateData)
      ).rejects.toMatchObject({
        statusCode: 409,
        errorCode: "CONFLICT",
      });
      expect(mockUserRepository.findByEmail).toHaveBeenCalledWith(
        "existing@example.com"
      );
      expect(mockUserRepository.update).not.toHaveBeenCalled();
    });

    it("should allow updating to same email", async () => {
      // Arrange
      const userId = 1;
      const updateData = { email: "john@example.com" };
      const mockUser = {
        id: userId,
        name: "John Doe",
        email: "john@example.com",
        password: "hashedPassword",
        createdAt: new Date(),
        updatedAt: new Date(),
        canUpdate: jest.fn().mockReturnValue(true),
        toPublic: jest.fn().mockReturnValue({
          id: userId,
          name: "John Doe",
          email: "john@example.com",
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      };
      mockUserRepository.findById.mockResolvedValue(mockUser as any);
      mockUserRepository.findByEmail.mockResolvedValue(null);
      mockUserRepository.update.mockResolvedValue(mockUser as any);

      // Act
      const result = await updateUser.execute(userId, updateData);

      // Assert
      expect(mockUserRepository.update).toHaveBeenCalled();
      expect(result.email).toBe("john@example.com");
    });

    it("should sanitize response data (no password exposed)", async () => {
      // Arrange
      const userId = 1;
      const updateData = { name: "Updated Name" };
      const mockUser = {
        id: userId,
        name: "John Doe",
        email: "john@example.com",
        password: "hashedPassword",
        createdAt: new Date(),
        updatedAt: new Date(),
        canUpdate: jest.fn().mockReturnValue(true),
        toPublic: jest.fn().mockReturnValue({
          id: userId,
          name: "Updated Name",
          email: "john@example.com",
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      };
      mockUserRepository.findById.mockResolvedValue(mockUser as any);
      mockUserRepository.findByEmail.mockResolvedValue(null);
      mockUserRepository.update.mockResolvedValue(mockUser as any);

      // Act
      const result = await updateUser.execute(userId, updateData);

      // Assert
      expect(result).not.toHaveProperty("password");
      expect(mockUser.toPublic).toHaveBeenCalled();
    });

    it("should throw when repository findById throws an error", async () => {
      // Arrange
      const userId = 1;
      const updateData = { name: "Test" };
      const dbError = new Error("Database connection failed");
      mockUserRepository.findById.mockRejectedValue(dbError);

      // Act & Assert
      await expect(updateUser.execute(userId, updateData)).rejects.toThrow(
        "Database connection failed"
      );
    });

    it("should throw when repository update throws an error", async () => {
      // Arrange
      const userId = 1;
      const updateData = { name: "Test" };
      const mockUser = {
        id: userId,
        name: "John Doe",
        email: "john@example.com",
        password: "hashedPassword",
        createdAt: new Date(),
        updatedAt: new Date(),
        canUpdate: jest.fn().mockReturnValue(true),
      };
      const dbError = new Error("Update operation failed");
      mockUserRepository.findById.mockResolvedValue(mockUser as any);
      mockUserRepository.findByEmail.mockResolvedValue(null);
      mockUserRepository.update.mockRejectedValue(dbError);

      // Act & Assert
      await expect(updateUser.execute(userId, updateData)).rejects.toThrow(
        "Update operation failed"
      );
    });

    it("should throw AppError.internal when update returns null", async () => {
      // Arrange
      const userId = 1;
      const updateData = { name: "Test" };
      const mockUser = {
        id: userId,
        name: "John Doe",
        email: "john@example.com",
        password: "hashedPassword",
        createdAt: new Date(),
        updatedAt: new Date(),
        canUpdate: jest.fn().mockReturnValue(true),
      };
      mockUserRepository.findById.mockResolvedValue(mockUser as any);
      mockUserRepository.findByEmail.mockResolvedValue(null);
      mockUserRepository.update.mockResolvedValue(null);

      // Act & Assert
      await expect(updateUser.execute(userId, updateData)).rejects.toThrow(
        AppError
      );
      await expect(
        updateUser.execute(userId, updateData)
      ).rejects.toMatchObject({
        statusCode: 500,
        errorCode: "INTERNAL_SERVER_ERROR",
      });
    });

    it("should handle password update correctly", async () => {
      // Arrange
      const userId = 1;
      const updateData = { password: "NewSecurePass123" };
      const mockUser = {
        id: userId,
        name: "John Doe",
        email: "john@example.com",
        password: "hashedPassword",
        createdAt: new Date(),
        updatedAt: new Date(),
        canUpdate: jest.fn().mockReturnValue(true),
        toPublic: jest.fn().mockReturnValue({
          id: userId,
          name: "John Doe",
          email: "john@example.com",
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      };
      mockUserRepository.findById.mockResolvedValue(mockUser as any);
      mockUserRepository.findByEmail.mockResolvedValue(null);
      mockUserRepository.update.mockResolvedValue(mockUser as any);

      // Act
      const result = await updateUser.execute(userId, updateData);

      // Assert
      expect(mockUserRepository.update).toHaveBeenCalled();
      const updateCall = mockUserRepository.update.mock.calls[0];
      expect(updateCall[0]).toBe(userId);
      expect(updateCall[1].password).toBeDefined();
      expect(result).not.toHaveProperty("password");
    });
  });
});
