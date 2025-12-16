import * as bcrypt from "bcrypt";

import { User } from "@domain/entities/User";
import { IUserRepository } from "@domain/repositories/IUserRepository";
import { AppError } from "@shared/errors/AppError";
import { jwtProvider } from "@shared/security";
import { Roles } from "@domain/entities/Role";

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
    if (!name || !name.trim()) {
      throw AppError.validationError("Name is required");
    }

    // Validate name length
    if (name.trim().length > 255) {
      throw AppError.validationError("Name cannot exceed 255 characters");
    }

    if (!email || !email.trim()) {
      throw AppError.validationError("Email is required");
    }

    // Normalize email
    const normalizedEmail = email.trim().toLowerCase();

    if (!this.isValidEmail(normalizedEmail)) {
      throw AppError.validationError("Invalid email format");
    }

    if (!password) {
      throw AppError.validationError("Password is required");
    }

    if (password.length < 8) {
      throw AppError.validationError(
        "Password must be at least 8 characters long"
      );
    }

    // Check if email already exists
    const existingUser = await this.userRepository.findByEmail(normalizedEmail);
    if (existingUser) {
      throw AppError.conflict("Email already registered");
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await this.userRepository.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      roles: [Roles.USER],
    } as User);

    // Generate JWT token
    const token = jwtProvider.sign({
      sub: String(user.id),
      email: user.email,
      roles: user.roles,
    });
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

  // private generateToken(userId: number): string {
  //   const secret = process.env.JWT_SECRET;
  //   if (!secret) {
  //     throw new Error("JWT_SECRET environment variable is not set");
  //   }
  //   return jwt.sign({ userId }, secret, {
  //     expiresIn: "24h",
  //   });
  // }
}
