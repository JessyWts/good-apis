import { IUserRepository } from '../../domain/repositories/IUserRepository';
import { User } from '@domain/entities/User';
import { CreateUserDto } from '@application/dto/CreateUserDto';
import { UserResponseDto, toUserResponseDto } from '@application/dto/UserResponseDto';
import { AppError } from '../../shared/errors/AppError';
import bcrypt from 'bcrypt';

/**
 * CreateUser Use Case
 * Handles the business logic for creating a new user
 * Follows Single Responsibility Principle
 */
export class CreateUser {
  private readonly saltRounds = 10;

  constructor(private readonly userRepository: IUserRepository) {}

  /**
   * Executes the create user use case
   * @param dto - User creation data
   * @returns Promise with the created user (without password)
   * @throws AppError.conflict if email already exists
   * @throws AppError.badRequest if validation fails
   */
  async execute(dto: CreateUserDto): Promise<UserResponseDto> {
    // Check if user with email already exists
    const existingUser = await this.userRepository.findByEmail(dto.email);
    if (existingUser) {
      throw AppError.conflict('User with this email already exists', {
        field: 'email',
        value: dto.email,
      });
    }

    // Hash password before storing
    const hashedPassword = await bcrypt.hash(dto.password, this.saltRounds);

    // Create user data using factory method
    const userData = User.create(dto.name, dto.email, hashedPassword);

    // Persist user to database
    const createdUser = await this.userRepository.create(userData);

    // Return sanitized user data
    return toUserResponseDto(createdUser.toPublic());
  }
}
