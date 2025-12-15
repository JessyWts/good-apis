import { IUserRepository } from "@domain/repositories/IUserRepository";
import {
  UserResponseDto,
  toUserResponseDto,
} from "@application/dto/UserResponseDto";
import { AppError } from "@shared/errors/AppError";

/**
 * GetAllUsers Use Case
 * Retrieves all users with optional pagination
 */
export class GetAllUsers {
  private readonly DEFAULT_LIMIT = 20;
  private readonly MAX_LIMIT = 100;

  constructor(private readonly userRepository: IUserRepository) {}

  /**
   * Executes the get all users use case
   * @param limit - Maximum number of users to return
   * @param offset - Number of users to skip for pagination
   * @returns Promise with array of users and pagination metadata
   * @throws AppError.badRequest if pagination parameters are invalid
   */
  async execute(
    limit?: number,
    offset?: number
  ): Promise<{
    users: UserResponseDto[];
    pagination: {
      total: number;
      limit: number;
      offset: number;
      hasMore: boolean;
    };
  }> {
    // Validate and sanitize pagination parameters
    const sanitizedLimit = this.sanitizeLimit(limit);
    const sanitizedOffset = this.sanitizeOffset(offset);

    // Retrieve users from repository
    const users = await this.userRepository.findAll(
      sanitizedLimit,
      sanitizedOffset
    );

    // Get total count for pagination
    const totalCount = await this.userRepository.count();

    // Map users to response DTOs
    const userDtos = users.map((user) => toUserResponseDto(user.toPublic()));

    // Calculate if there are more users
    const hasMore = sanitizedOffset + users.length < totalCount;

    return {
      users: userDtos,
      pagination: {
        total: totalCount,
        limit: sanitizedLimit,
        offset: sanitizedOffset,
        hasMore,
      },
    };
  }

  /**
   * Sanitizes and validates the limit parameter
   * @throws AppError.badRequest if limit is negative
   */
  private sanitizeLimit(limit?: number): number {
    if (limit !== undefined && limit < 0) {
      throw AppError.badRequest("Limit cannot be negative");
    }

    if (!limit || limit <= 0) {
      return this.DEFAULT_LIMIT;
    }

    if (limit > this.MAX_LIMIT) {
      return this.MAX_LIMIT;
    }

    return Math.floor(limit);
  }

  /**
   * Sanitizes and validates the offset parameter
   * @throws AppError.badRequest if offset is negative
   */
  private sanitizeOffset(offset?: number): number {
    if (offset !== undefined && offset < 0) {
      throw AppError.badRequest("Offset cannot be negative");
    }

    if (!offset || offset < 0) {
      return 0;
    }

    return Math.floor(offset);
  }
}
