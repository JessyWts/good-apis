import { beforeEach, describe, expect, jest, it } from "@jest/globals";
import { GetAllUsers } from "../../../src/application/use-cases/GetAllUsers";
import { IUserRepository } from "../../../src/domain/repositories/IUserRepository";
import { AppError } from "../../../src/shared/errors/AppError";
import { UserResponseDto } from "../../../src/application/dto/UserResponseDto";

/**
 * GetAllUsers Use Case Unit Tests
 * Tests business logic for fetching paginated users without database dependencies
 */
describe("GetAllUsers Use Case", () => {
  let getAllUsers: GetAllUsers;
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
    getAllUsers = new GetAllUsers(mockUserRepository);
  });

  describe("execute", () => {
    it("should retrieve all users with default pagination", async () => {
      // Arrange
      const mockUsers = [
        {
          id: 1,
          name: "John Doe",
          email: "john@example.com",
          password: "hashedPassword",
          createdAt: new Date(),
          updatedAt: new Date(),
          toPublic: jest.fn().mockReturnValue({
            id: 1,
            name: "John Doe",
            email: "john@example.com",
            createdAt: new Date(),
            updatedAt: new Date(),
          }),
        },
        {
          id: 2,
          name: "Jane Smith",
          email: "jane@example.com",
          password: "hashedPassword",
          createdAt: new Date(),
          updatedAt: new Date(),
          toPublic: jest.fn().mockReturnValue({
            id: 2,
            name: "Jane Smith",
            email: "jane@example.com",
            createdAt: new Date(),
            updatedAt: new Date(),
          }),
        },
      ];

      mockUserRepository.findAll.mockResolvedValue(mockUsers as any);
      mockUserRepository.count.mockResolvedValue(2);

      // Act
      const result = await getAllUsers.execute();

      // Assert
      expect(mockUserRepository.findAll).toHaveBeenCalled();
      expect(mockUserRepository.count).toHaveBeenCalled();
      expect(result.users).toHaveLength(2);
      expect(result.users[0].name).toBe("John Doe");
      expect(result.users[1].name).toBe("Jane Smith");
      expect(result.users[0]).not.toHaveProperty("password");
      expect(result.users[1]).not.toHaveProperty("password");
      expect(result.pagination).toEqual({
        total: 2,
        limit: 20,
        offset: 0,
        hasMore: false,
      });
    });

    it("should retrieve users with custom limit and offset", async () => {
      // Arrange
      const limit = 5;
      const offset = 10;
      const mockUsers = [
        {
          id: 11,
          name: "User 11",
          email: "user11@example.com",
          password: "hashedPassword",
          createdAt: new Date(),
          updatedAt: new Date(),
          toPublic: jest.fn().mockReturnValue({
            id: 11,
            name: "User 11",
            email: "user11@example.com",
            createdAt: new Date(),
            updatedAt: new Date(),
          }),
        },
      ];

      mockUserRepository.findAll.mockResolvedValue(mockUsers as any);
      mockUserRepository.count.mockResolvedValue(20);

      // Act
      const result = await getAllUsers.execute(limit, offset);

      // Assert
      expect(mockUserRepository.findAll).toHaveBeenCalledWith(limit, offset);
      expect(result.pagination.limit).toBe(5);
      expect(result.pagination.offset).toBe(10);
      expect(result.pagination.total).toBe(20);
      expect(result.pagination.hasMore).toBe(true);
    });

    it("should return empty array when no users exist", async () => {
      // Arrange
      mockUserRepository.findAll.mockResolvedValue([]);
      mockUserRepository.count.mockResolvedValue(0);

      // Act
      const result = await getAllUsers.execute();

      // Assert
      expect(result.users).toHaveLength(0);
      expect(result.pagination.total).toBe(0);
      expect(result.pagination.hasMore).toBe(false);
    });

    it("should handle pagination correctly with hasMore flag", async () => {
      // Arrange - Setup scenario: 15 users total, requesting 10 per page
      const mockUsers = Array.from({ length: 10 }, (_, i) => ({
        id: i + 1,
        name: `User ${i + 1}`,
        email: `user${i + 1}@example.com`,
        password: "hashedPassword",
        createdAt: new Date(),
        updatedAt: new Date(),
        toPublic: jest.fn().mockReturnValue({
          id: i + 1,
          name: `User ${i + 1}`,
          email: `user${i + 1}@example.com`,
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      }));

      mockUserRepository.findAll.mockResolvedValue(mockUsers as any);
      mockUserRepository.count.mockResolvedValue(15);

      // Act
      const result = await getAllUsers.execute(10, 0);

      // Assert
      expect(result.users).toHaveLength(10);
      expect(result.pagination.total).toBe(15);
      expect(result.pagination.hasMore).toBe(true);
    });

    it("should handle last page correctly with hasMore false", async () => {
      // Arrange - Last page scenario
      const mockUsers = Array.from({ length: 5 }, (_, i) => ({
        id: i + 11,
        name: `User ${i + 11}`,
        email: `user${i + 11}@example.com`,
        password: "hashedPassword",
        createdAt: new Date(),
        updatedAt: new Date(),
        toPublic: jest.fn().mockReturnValue({
          id: i + 11,
          name: `User ${i + 11}`,
          email: `user${i + 11}@example.com`,
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      }));

      mockUserRepository.findAll.mockResolvedValue(mockUsers as any);
      mockUserRepository.count.mockResolvedValue(15);

      // Act - Request page 2 with 10 items per page (offset 10)
      const result = await getAllUsers.execute(10, 10);

      // Assert
      expect(result.users).toHaveLength(5);
      expect(result.pagination.total).toBe(15);
      expect(result.pagination.hasMore).toBe(false);
    });

    it("should throw AppError.badRequest when limit is negative", async () => {
      // Act & Assert
      await expect(getAllUsers.execute(-5, 0)).rejects.toThrow(AppError);
      await expect(getAllUsers.execute(-5, 0)).rejects.toMatchObject({
        statusCode: 400,
        errorCode: "BAD_REQUEST",
      });
      expect(mockUserRepository.findAll).not.toHaveBeenCalled();
    });

    it("should use default limit when limit is zero", async () => {
      // Arrange - limit=0 gets replaced with DEFAULT_LIMIT (20)
      const mockUsers = Array.from({ length: 20 }, (_, i) => ({
        id: i + 1,
        name: `User ${i + 1}`,
        email: `user${i + 1}@example.com`,
        password: "hashedPassword",
        createdAt: new Date(),
        updatedAt: new Date(),
        toPublic: jest.fn().mockReturnValue({
          id: i + 1,
          name: `User ${i + 1}`,
          email: `user${i + 1}@example.com`,
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      }));

      mockUserRepository.findAll.mockResolvedValue(mockUsers as any);
      mockUserRepository.count.mockResolvedValue(20);

      // Act
      const result = await getAllUsers.execute(0, 0);

      // Assert - Should use DEFAULT_LIMIT (20) instead of throwing error
      expect(mockUserRepository.findAll).toHaveBeenCalledWith(20, 0);
      expect(result.pagination.limit).toBe(20);
    });

    it("should floor limit when limit is not integer", async () => {
      // Arrange - limit=10.5 gets floored to 10
      const mockUsers = Array.from({ length: 10 }, (_, i) => ({
        id: i + 1,
        name: `User ${i + 1}`,
        email: `user${i + 1}@example.com`,
        password: "hashedPassword",
        createdAt: new Date(),
        updatedAt: new Date(),
        toPublic: jest.fn().mockReturnValue({
          id: i + 1,
          name: `User ${i + 1}`,
          email: `user${i + 1}@example.com`,
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      }));

      mockUserRepository.findAll.mockResolvedValue(mockUsers as any);
      mockUserRepository.count.mockResolvedValue(10);

      // Act
      const result = await getAllUsers.execute(10.5, 0);

      // Assert - Should floor 10.5 to 10
      expect(mockUserRepository.findAll).toHaveBeenCalledWith(10, 0);
      expect(result.pagination.limit).toBe(10);
    });

    it("should throw AppError.badRequest when offset is negative", async () => {
      // Act & Assert
      await expect(getAllUsers.execute(10, -1)).rejects.toThrow(AppError);
      await expect(getAllUsers.execute(10, -1)).rejects.toMatchObject({
        statusCode: 400,
        errorCode: "BAD_REQUEST",
      });
      expect(mockUserRepository.findAll).not.toHaveBeenCalled();
    });

    it("should floor offset when offset is not integer", async () => {
      // Arrange - offset=5.5 gets floored to 5
      const mockUsers = [
        {
          id: 6,
          name: "User 6",
          email: "user6@example.com",
          password: "hashedPassword",
          createdAt: new Date(),
          updatedAt: new Date(),
          toPublic: jest.fn().mockReturnValue({
            id: 6,
            name: "User 6",
            email: "user6@example.com",
            createdAt: new Date(),
            updatedAt: new Date(),
          }),
        },
      ];

      mockUserRepository.findAll.mockResolvedValue(mockUsers as any);
      mockUserRepository.count.mockResolvedValue(20);

      // Act
      const result = await getAllUsers.execute(10, 5.5);

      // Assert - Should floor 5.5 to 5
      expect(mockUserRepository.findAll).toHaveBeenCalledWith(10, 5);
      expect(result.pagination.offset).toBe(5);
    });

    it("should cap limit to MAX_LIMIT when limit exceeds maximum (100)", async () => {
      // Arrange - limit=101 gets capped to MAX_LIMIT (100)
      const mockUsers = Array.from({ length: 100 }, (_, i) => ({
        id: i + 1,
        name: `User ${i + 1}`,
        email: `user${i + 1}@example.com`,
        password: "hashedPassword",
        createdAt: new Date(),
        updatedAt: new Date(),
        toPublic: jest.fn().mockReturnValue({
          id: i + 1,
          name: `User ${i + 1}`,
          email: `user${i + 1}@example.com`,
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      }));

      mockUserRepository.findAll.mockResolvedValue(mockUsers as any);
      mockUserRepository.count.mockResolvedValue(100);

      // Act
      const result = await getAllUsers.execute(101, 0);

      // Assert - Should cap to MAX_LIMIT (100)
      expect(mockUserRepository.findAll).toHaveBeenCalledWith(100, 0);
      expect(result.pagination.limit).toBe(100);
    });

    it("should allow maximum limit of 100", async () => {
      // Arrange
      const mockUsers = Array.from({ length: 100 }, (_, i) => ({
        id: i + 1,
        name: `User ${i + 1}`,
        email: `user${i + 1}@example.com`,
        password: "hashedPassword",
        createdAt: new Date(),
        updatedAt: new Date(),
        toPublic: jest.fn().mockReturnValue({
          id: i + 1,
          name: `User ${i + 1}`,
          email: `user${i + 1}@example.com`,
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      }));

      mockUserRepository.findAll.mockResolvedValue(mockUsers as any);
      mockUserRepository.count.mockResolvedValue(100);

      // Act
      const result = await getAllUsers.execute(100, 0);

      // Assert
      expect(result.users).toHaveLength(100);
      expect(mockUserRepository.findAll).toHaveBeenCalledWith(100, 0);
    });

    it("should sanitize user data (no passwords exposed)", async () => {
      // Arrange
      const mockUsers = [
        {
          id: 1,
          name: "John Doe",
          email: "john@example.com",
          password: "hashedPassword",
          createdAt: new Date(),
          updatedAt: new Date(),
          toPublic: jest.fn().mockReturnValue({
            id: 1,
            name: "John Doe",
            email: "john@example.com",
            createdAt: new Date(),
            updatedAt: new Date(),
          }),
        },
      ];

      mockUserRepository.findAll.mockResolvedValue(mockUsers as any);
      mockUserRepository.count.mockResolvedValue(1);

      // Act
      const result = await getAllUsers.execute();

      // Assert
      result.users.forEach((user: UserResponseDto) => {
        expect(user).not.toHaveProperty("password");
      });
      expect(mockUsers[0].toPublic).toHaveBeenCalled();
    });

    it("should throw when repository findAll throws an error", async () => {
      // Arrange
      const dbError = new Error("Database connection failed");
      mockUserRepository.findAll.mockRejectedValue(dbError);

      // Act & Assert
      await expect(getAllUsers.execute()).rejects.toThrow(
        "Database connection failed"
      );
    });

    it("should throw when repository count throws an error", async () => {
      // Arrange
      const mockUsers = [
        {
          id: 1,
          name: "John Doe",
          email: "john@example.com",
          password: "hashedPassword",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];
      const dbError = new Error("Count query failed");
      mockUserRepository.findAll.mockResolvedValue(mockUsers as any);
      mockUserRepository.count.mockRejectedValue(dbError);

      // Act & Assert
      await expect(getAllUsers.execute()).rejects.toThrow("Count query failed");
    });

    it("should correctly calculate hasMore when items equal limit", async () => {
      // Arrange - Exactly 10 items when requesting 10 per page
      const mockUsers = Array.from({ length: 10 }, (_, i) => ({
        id: i + 1,
        name: `User ${i + 1}`,
        email: `user${i + 1}@example.com`,
        password: "hashedPassword",
        createdAt: new Date(),
        updatedAt: new Date(),
        toPublic: jest.fn().mockReturnValue({
          id: i + 1,
          name: `User ${i + 1}`,
          email: `user${i + 1}@example.com`,
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      }));

      mockUserRepository.findAll.mockResolvedValue(mockUsers as any);
      mockUserRepository.count.mockResolvedValue(10);

      // Act
      const result = await getAllUsers.execute(10, 0);

      // Assert
      expect(result.users).toHaveLength(10);
      expect(result.pagination.total).toBe(10);
      expect(result.pagination.hasMore).toBe(false);
    });

    it("should return correct response structure", async () => {
      // Arrange
      const mockUsers = [
        {
          id: 1,
          name: "John Doe",
          email: "john@example.com",
          password: "hashedPassword",
          createdAt: new Date(),
          updatedAt: new Date(),
          toPublic: jest.fn().mockReturnValue({
            id: 1,
            name: "John Doe",
            email: "john@example.com",
            createdAt: new Date(),
            updatedAt: new Date(),
          }),
        },
      ];

      mockUserRepository.findAll.mockResolvedValue(mockUsers as any);
      mockUserRepository.count.mockResolvedValue(1);

      // Act
      const result = await getAllUsers.execute();

      // Assert
      expect(result).toHaveProperty("users");
      expect(result).toHaveProperty("pagination");
      expect(result.pagination).toHaveProperty("total");
      expect(result.pagination).toHaveProperty("limit");
      expect(result.pagination).toHaveProperty("offset");
      expect(result.pagination).toHaveProperty("hasMore");
      expect(typeof result.pagination.total).toBe("number");
      expect(typeof result.pagination.limit).toBe("number");
      expect(typeof result.pagination.offset).toBe("number");
      expect(typeof result.pagination.hasMore).toBe("boolean");
    });
  });
});
