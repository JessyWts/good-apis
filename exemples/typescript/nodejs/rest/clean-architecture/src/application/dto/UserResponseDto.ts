/**
 * UserResponseDto
 * Data Transfer Object for user responses
 * Excludes sensitive data like password
 */

export interface UserResponseDto {
  id: number;
  name: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Maps a User entity to UserResponseDto
 */
export function toUserResponseDto(user: {
  id: number;
  name: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}): UserResponseDto {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}