import { beforeEach, describe, expect, jest, it } from "@jest/globals";
import bcrypt from "bcrypt";
import { AuthenticateUser } from "../../../src/application/use-cases/AuthenticateUser";
import { IUserRepository } from "../../../src/domain/repositories/IUserRepository";
import { User } from "../../../src/domain/entities/User";
import { AppError } from "../../../src/shared/errors/AppError";
import { JwtProvider } from "../../../src/shared/security/JwtProvider";
import { Roles } from "../../../src/domain/entities/Role";

jest.mock("bcrypt");

describe("AuthenticateUser Use Case", () => {
  let authenticateUser: AuthenticateUser;
  let mockUserRepository: jest.Mocked<IUserRepository>;
  let mockJwtProvider: jest.Mocked<JwtProvider>;

  const validUser = new User(
    1,
    "John Doe",
    "john@example.com",
    "hashed_password",
    [Roles.USER],
    true,
    new Date(),
    new Date()
  );

  beforeEach(() => {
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
      updateRoles: jest.fn(),
      updatePassword: jest.fn(),
    };

    mockJwtProvider = {
      sign: jest.fn().mockReturnValue("valid.jwt.token"),
      verify: jest.fn(),
      decode: jest.fn(),
    } as any;

    authenticateUser = new AuthenticateUser(
      mockUserRepository,
      mockJwtProvider
    );
  });

  describe("execute", () => {
    it("should authenticate user with valid credentials", async () => {
      // Arrange
      mockUserRepository.findByEmail.mockResolvedValue(validUser);
      (bcrypt.compare as jest.Mock<any>).mockResolvedValue(true);

      // Act
      const result = await authenticateUser.execute({
        email: "john@example.com",
        password: "password123",
      });

      // Assert
      expect(mockUserRepository.findByEmail).toHaveBeenCalledWith(
        "john@example.com"
      );
      expect(bcrypt.compare).toHaveBeenCalledWith(
        "password123",
        validUser.password
      );
      expect(mockUserRepository.updateLastLogin).toHaveBeenCalledWith(
        validUser.id,
        expect.any(Date)
      );
      expect(mockJwtProvider.sign).toHaveBeenCalledWith({
        sub: String(validUser.id),
        email: validUser.email,
        roles: validUser.roles,
      });
      expect(result.token).toBe("valid.jwt.token");
      expect(result.user).toEqual({
        id: validUser.id,
        name: validUser.name,
        email: validUser.email,
        roles: validUser.roles,
        isActive: validUser.isActive,
      });
    });

    it("should throw unauthorized error for non-existent user", async () => {
      // Arrange
      mockUserRepository.findByEmail.mockResolvedValue(null);

      // Act & Assert
      await expect(
        authenticateUser.execute({
          email: "nonexistent@example.com",
          password: "password123",
        })
      ).rejects.toThrow(AppError);

      await expect(
        authenticateUser.execute({
          email: "nonexistent@example.com",
          password: "password123",
        })
      ).rejects.toMatchObject({
        statusCode: 401,
        errorCode: "UNAUTHORIZED",
      });
    });

    it("should throw unauthorized error for invalid password", async () => {
      // Arrange
      mockUserRepository.findByEmail.mockResolvedValue(validUser);
      (bcrypt.compare as jest.Mock<any>).mockResolvedValue(false);

      // Act & Assert
      await expect(
        authenticateUser.execute({
          email: "john@example.com",
          password: "wrongpassword",
        })
      ).rejects.toThrow(AppError);

      await expect(
        authenticateUser.execute({
          email: "john@example.com",
          password: "wrongpassword",
        })
      ).rejects.toMatchObject({
        statusCode: 401,
        errorCode: "UNAUTHORIZED",
      });
    });

    it("should throw forbidden error for inactive user", async () => {
      // Arrange
      const inactiveUser = new User(
        1,
        "Inactive User",
        "inactive@example.com",
        "hashed_password",
        [Roles.USER],
        false,
        new Date(),
        new Date()
      );
      mockUserRepository.findByEmail.mockResolvedValue(inactiveUser);
      (bcrypt.compare as jest.Mock<any>).mockResolvedValue(true);

      // Act & Assert
      await expect(
        authenticateUser.execute({
          email: "inactive@example.com",
          password: "password123",
        })
      ).rejects.toThrow(AppError);

      await expect(
        authenticateUser.execute({
          email: "inactive@example.com",
          password: "password123",
        })
      ).rejects.toMatchObject({
        statusCode: 403,
        errorCode: "FORBIDDEN",
      });
    });

    it("should throw bad request error for missing email", async () => {
      // Act & Assert
      await expect(
        authenticateUser.execute({
          email: "",
          password: "password123",
        })
      ).rejects.toThrow(AppError);

      await expect(
        authenticateUser.execute({
          email: "",
          password: "password123",
        })
      ).rejects.toMatchObject({
        statusCode: 400,
        errorCode: "BAD_REQUEST",
      });
    });

    it("should throw bad request error for missing password", async () => {
      // Act & Assert
      await expect(
        authenticateUser.execute({
          email: "john@example.com",
          password: "",
        })
      ).rejects.toThrow(AppError);

      await expect(
        authenticateUser.execute({
          email: "john@example.com",
          password: "",
        })
      ).rejects.toMatchObject({
        statusCode: 400,
        errorCode: "BAD_REQUEST",
      });
    });

    it("should include multiple roles in token", async () => {
      // Arrange
      const adminUser = new User(
        1,
        "Admin User",
        "admin@example.com",
        "hashed_password",
        [Roles.USER, Roles.ADMIN],
        true,
        new Date(),
        new Date()
      );
      mockUserRepository.findByEmail.mockResolvedValue(adminUser);
      (bcrypt.compare as jest.Mock<any>).mockResolvedValue(true);

      // Act
      await authenticateUser.execute({
        email: "admin@example.com",
        password: "password123",
      });

      // Assert
      expect(mockJwtProvider.sign).toHaveBeenCalledWith(
        expect.objectContaining({
          roles: ["USER", "ADMIN"],
        })
      );
    });

    it("should not expose password in response", async () => {
      // Arrange
      mockUserRepository.findByEmail.mockResolvedValue(validUser);
      (bcrypt.compare as jest.Mock<any>).mockResolvedValue(true);

      // Act
      const result = await authenticateUser.execute({
        email: "john@example.com",
        password: "password123",
      });

      // Assert
      expect(result.user).not.toHaveProperty("password");
    });

    it("should update last login timestamp", async () => {
      // Arrange
      mockUserRepository.findByEmail.mockResolvedValue(validUser);
      (bcrypt.compare as jest.Mock<any>).mockResolvedValue(true);

      // Act
      await authenticateUser.execute({
        email: "john@example.com",
        password: "password123",
      });

      // Assert
      expect(mockUserRepository.updateLastLogin).toHaveBeenCalledWith(
        validUser.id,
        expect.any(Date)
      );
    });
  });
});
