/**
 * Authentication Response DTO
 * Returned after successful login
 */
export interface AuthResponseDto {
  token: string;
  user: {
    id: number;
    name: string;
    email: string;
    roles: string[];
    isActive: boolean;
  };
}
