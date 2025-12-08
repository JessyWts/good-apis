import { IUserRepository } from "../../domain/repositories/IUserRepository";
import { AppError } from "../../shared/errors/AppError";

/**
 * DeleteUser Use Case
 * Removes a user from the system
 */
export class DeleteUser {
  constructor(private readonly userRepository: IUserRepository) {}

  /**
   * Executes the delete user use case
   * @param id - User ID to delete
   * @returns Promise<void>
   * @throws AppError.notFound if user doesn't exist
   * @throws AppError.internal if deletion fails
   */
  async execute(id: number): Promise<void> {
    // Validate ID format
    if (!id || id <= 0 || !Number.isInteger(id)) {
      throw AppError.badRequest("Invalid user ID format");
    }

    // Check if user exists
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw AppError.notFound(`User with ID ${id} Not Found`);
    }

    // Attempt to delete user
    const deleted = await this.userRepository.delete(id);
    if (!deleted) {
      throw AppError.internal("Failed to delete user from database");
    }
  }
}
