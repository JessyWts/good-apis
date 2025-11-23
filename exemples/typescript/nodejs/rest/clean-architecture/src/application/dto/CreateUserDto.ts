/**
 * CreateUserDto
 * Data Transfer Object for user creation requests
 * Used to validate and transfer data from presentation to application layer
 */

export interface CreateUserDto {
  name: string;
  email: string;
  password: string;
}

/**
 * Validates CreateUserDto data
 */
export function validateCreateUserDto(dto: any): dto is CreateUserDto {
  if (!dto || typeof dto !== 'object') {
    return false;
  }

  if (!dto.name || typeof dto.name !== 'string' || dto.name.trim().length === 0) {
    return false;
  }

  if (!dto.email || typeof dto.email !== 'string') {
    return false;
  }

  if (!dto.password || typeof dto.password !== 'string' || dto.password.length < 6) {
    return false;
  }

  return true;
}