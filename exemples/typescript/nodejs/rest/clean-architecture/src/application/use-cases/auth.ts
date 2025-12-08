import { User } from "@domain/entities/User";
import { IUserRepository } from "@domain/repositories/IUserRepository";
import { AppError } from "@shared/errors/AppError";
import * as bcrypt from "bcrypt";
import * as jwt from "jsonwebtoken";

export interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    id: number;
    name: string;
    email: string;
    token: string;
    expiresIn: number;
  };
}

/**
 * Login Use Case
 * Authenticates user with email and password
 */
export class Login {
  constructor(private userRepository: IUserRepository) {}

  async execute(email: string, password: string): Promise<LoginResponse> {
    // Validate inputs
    if (!email || !password) {
      throw AppError.validationError("Email and password are required");
    }

    // Find user by email
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw AppError.unauthorized("Invalid email or password");
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw AppError.unauthorized("Invalid email or password");
    }

    // Generate JWT token
    const token = this.generateToken(user.id);
    const expiresIn = 24 * 60 * 60; // 24 hours in seconds

    return {
      success: true,
      message: "Login successful",
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        token,
        expiresIn,
      },
    };
  }

  private generateToken(userId: number): string {
    const secret = process.env.JWT_SECRET || "your-secret-key";
    return jwt.sign({ userId, iat: Math.floor(Date.now() / 1000) }, secret, {
      expiresIn: "24h",
    });
  }
}

export interface RegisterResponse {
  success: boolean;
  message: string;
  data: {
    id: number;
    name: string;
    email: string;
    token: string;
    expiresIn: number;
  };
}

/**
 * Register Use Case
 * Creates a new user account
 */
export class Register {
  constructor(private userRepository: IUserRepository) {}

  async execute(
    name: string,
    email: string,
    password: string
  ): Promise<RegisterResponse> {
    // Validate inputs
    if (!name || !email || !password) {
      throw AppError.validationError("Name, email, and password are required");
    }

    if (!this.isValidEmail(email)) {
      throw AppError.validationError("Invalid email format");
    }

    if (password.length < 8) {
      throw AppError.validationError("Password must be at least 8 characters");
    }

    // Check if email already exists
    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser) {
      throw AppError.conflict("Email already registered");
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await this.userRepository.create({
      name,
      email,
      password: hashedPassword,
    } as User);

    // Generate JWT token
    const token = this.generateToken(user.id);
    const expiresIn = 24 * 60 * 60;

    return {
      success: true,
      message: "User registered successfully",
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        token,
        expiresIn,
      },
    };
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  private generateToken(userId: number): string {
    const secret = process.env.JWT_SECRET || "your-secret-key";
    return jwt.sign({ userId, iat: Math.floor(Date.now() / 1000) }, secret, {
      expiresIn: "24h",
    });
  }
}

export interface RefreshTokenResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    expiresIn: number;
  };
}

/**
 * RefreshToken Use Case
 * Generates a new token from an existing valid token
 */
export class RefreshToken {
  execute(oldToken: string): RefreshTokenResponse {
    const secret = process.env.JWT_SECRET || "your-secret-key";

    try {
      // Verify old token
      const decoded = jwt.verify(oldToken, secret) as any;

      // Generate new token
      const newToken = jwt.sign(
        { userId: decoded.userId, iat: Math.floor(Date.now() / 1000) },
        secret,
        { expiresIn: "24h" }
      );
      const expiresIn = 24 * 60 * 60;

      return {
        success: true,
        message: "Token refreshed successfully",
        data: {
          token: newToken,
          expiresIn,
        },
      };
    } catch (error) {
      throw AppError.unauthorized("Invalid or expired token");
    }
  }
}
