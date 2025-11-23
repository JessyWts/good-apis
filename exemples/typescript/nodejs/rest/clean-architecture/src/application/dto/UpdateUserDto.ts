/**
 * UpdateUserDto
 * Data Transfer Object for user update requests
 * All fields are optional as partial updates are allowed
 */

export interface UpdateUserDto {
  name?: string;
  email?: string;
  password?: string;
}

/**
 * Validates UpdateUserDto data
 */
export function validateUpdateUserDto(dto: any): dto is UpdateUserDto {
  if (!dto || typeof dto !== 'object') {
    return false;
  }

  // At least one field must be provided
  if (!dto.name && !dto.email && !dto.password) {
    return false;
  }

  if (dto.name !== undefined && (typeof dto.name !== 'string' || dto.name.trim().length === 0)) {
    return false;
  }

  if (dto.email !== undefined && typeof dto.email !== 'string') {
    return false;
  }

  if (dto.password !== undefined && (typeof dto.password !== 'string' || dto.password.length < 6)) {
    return false;
  }

  return true;
}