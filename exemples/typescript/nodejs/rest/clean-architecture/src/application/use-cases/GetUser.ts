import {
  toUserResponseDto,
  UserResponseDto,
} from "@application/dto/UserResponseDto";
import { IUserRepository } from "@domain/repositories/IUserRepository";
import { AppError } from "@shared/errors/AppError";

/**
 * GetUser Use Case
 * Retrieves a user by ID and returns sanitized data
 */
export class GetUser {
  constructor(private userRepository: IUserRepository) {}

  async execute(id: number): Promise<UserResponseDto> {
    // Validate ID format
    if (!id || id <= 0 || !Number.isInteger(id)) {
      throw AppError.badRequest("Invalid user ID format");
    }

    const user = await this.userRepository.findById(id);

    if (!user) {
      throw AppError.notFound(`User with ID ${id} Not Found`);
    }

    return toUserResponseDto(user.toPublic());
  }
}
