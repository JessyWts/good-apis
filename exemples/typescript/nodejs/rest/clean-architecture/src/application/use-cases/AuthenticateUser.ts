import bcrypt from "bcrypt";

import { IUserRepository } from "@domain/repositories/IUserRepository";
import { AppError } from "@shared/errors/AppError";
import { JwtProvider } from "@shared/security/JwtProvider";
import { AuthResponseDto } from "@application/dto/AuthResponseDto";
import { LoginRequestDto } from "@application/dto/LoginRequestDto";
import { Roles } from "@domain/entities/Role";

export class AuthenticateUser {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly jwtProvider: JwtProvider
  ) {}

  async execute(credentials: LoginRequestDto): Promise<AuthResponseDto> {
    const { email, password } = credentials;

    if (!email || !password) {
      throw AppError.badRequest("Email and password are required");
    }

    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw AppError.unauthorized("Invalid credentials");
    }

    // Check if user is active
    if (!user.isActive) {
      throw AppError.forbidden("Account is inactive");
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw AppError.unauthorized("Invalid credentials");
    }

    await this.userRepository.updateLastLogin(user.id, new Date());

    const token = this.jwtProvider.sign({
      sub: String(user.id), // Ensure sub is a number
      email: user.email,
      roles: user.roles ?? [Roles.USER],
    });

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        isActive: user.isActive,
        roles: user.roles,
      },
    };
  }
}
