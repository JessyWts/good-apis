import { IUserRepository } from "../../domain/repositories/IUserRepository";
import { UpdateUserDto } from "@application/dto/UpdateUserDto";
import {
  UserResponseDto,
  toUserResponseDto,
} from "@application/dto/UserResponseDto";
import { AppError } from "../../shared/errors/AppError";
import bcrypt from "bcrypt";

/**
 * UpdateUser Use Case
 * Handles the business logic for updating an existing user
 */
export class UpdateUser {
  private readonly saltRounds = 10;

  constructor(private readonly userRepository: IUserRepository) {}

  /**
   * Executes the update user use case
   * @param id - User ID
   * @param dto - User update data
   * @returns Promise with updated user
   * @throws AppError.badRequest if ID or data is invalid
   * @throws AppError.notFound if user doesn't exist
   * @throws AppError.conflict if email already exists
   */
  async execute(id: number, dto: UpdateUserDto): Promise<UserResponseDto> {
    // Validate ID format
    if (!id || id <= 0 || !Number.isInteger(id)) {
      throw AppError.badRequest("Invalid user ID format");
    }

    // Check if user exists
    const existingUser = await this.userRepository.findById(id);
    if (!existingUser) {
      throw AppError.notFound(`User with ID ${id} Not Found`);
    }

    // If email is being updated, check if it's already taken by another user
    if (dto.email && dto.email !== existingUser.email) {
      const userWithEmail = await this.userRepository.findByEmail(dto.email);
      if (userWithEmail && userWithEmail.id !== id) {
        throw AppError.conflict("Email is already taken by another user", {
          field: "email",
          value: dto.email,
        });
      }
    }

    // Validate if user can be updated with new data
    if (!existingUser.canUpdate(dto.name, dto.email)) {
      throw AppError.badRequest("Invalid update data");
    }

    // Prepare update data
    const updateData: any = {};

    if (dto.name) {
      updateData.name = dto.name.trim();
    }

    if (dto.email) {
      updateData.email = dto.email.toLowerCase().trim();
    }

    // Hash password if provided
    if (dto.password) {
      updateData.password = await bcrypt.hash(dto.password, this.saltRounds);
    }

    // Update user in repository
    const updatedUser = await this.userRepository.update(id, updateData);

    if (!updatedUser) {
      throw AppError.internal("Failed to update user in database");
    }

    // Return sanitized user data
    return toUserResponseDto(updatedUser.toPublic());
  }
}
