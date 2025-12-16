import { IUserRepository } from "@domain/repositories/IUserRepository";
import { AppError } from "@shared/errors/AppError";
import { jwtProvider } from "@shared/security";
import * as bcrypt from "bcrypt";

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
    if (!email || !email.trim()) {
      throw AppError.validationError("Email is required");
    }

    if (!password) {
      throw AppError.validationError("Password is required");
    }

    // Normalize email
    const normalizedEmail = email.trim().toLowerCase();

    // Find user by email
    const user = await this.userRepository.findByEmail(normalizedEmail);
    if (!user) {
      throw AppError.unauthorized("Invalid email or password");
    }

    // Check if user is active
    if (!user.isActive) {
      throw AppError.unauthorized("Account is inactive");
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw AppError.unauthorized("Invalid email or password");
    }

    // Update last login
    await this.userRepository.updateLastLogin(user.id, new Date());

    // Generate JWT token using jwtProvider
    const token = jwtProvider.sign({
      sub: String(user.id),
      email: user.email,
      roles: user.roles,
    });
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
}
