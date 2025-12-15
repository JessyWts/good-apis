import { Roles } from "@domain/entities/Role";
import { User } from "../entities/User";

/**
 * IUserRepository Interface
 * Defines the contract for user data persistence
 * This interface is part of the domain layer and is implemented in the infrastructure layer
 * Following the Dependency Inversion Principle
 */

export interface IUserRepository {
  /**
   * Creates a new user in the database
   * @param user - User data without ID
   * @returns Promise with the created user including generated ID
   */
  create(user: Omit<User, "id" | "createdAt" | "updatedAt">): Promise<User>;

  /**
   * Finds a user by their unique ID
   * @param id - User ID
   * @returns Promise with the user or null if not found
   */
  findById(id: number): Promise<User | null>;

  /**
   * Finds a user by their email address
   * @param email - User email
   * @returns Promise with the user or null if not found
   */
  findByEmail(email: string): Promise<User | null>;

  /**
   * Retrieves all users from the database
   * @param limit - Maximum number of users to return
   * @param offset - Number of users to skip for pagination
   * @returns Promise with array of users
   */
  findAll(limit?: number, offset?: number): Promise<User[]>;

  /**
   * Updates an existing user
   * @param id - User ID
   * @param userData - Partial user data to update
   * @returns Promise with the updated user or null if not found
   */
  update(
    id: number,
    userData: Partial<Omit<User, "id" | "createdAt">>
  ): Promise<User | null>;

  /**
   * Updates the password of a user
   * @param id - User ID
   * @param newPassword - New password string
   * @returns Promise with boolean indicating success
   */
  updatePassword(id: number, newPassword: string): Promise<boolean>;

  /**
   * Update user's last login timestamp
   */
  updateLastLogin(id: number, lastLogin: Date): Promise<boolean>;

  /**
   * Updates the roles of a user
   * @param id - User ID
   * @param roles - Array of role strings
   * @returns Promise with boolean indicating success
   */
  updateRoles(id: number, roles: Roles[]): Promise<boolean>;

  /**
   * Deletes a user from the database
   * @param id - User ID
   * @returns Promise with boolean indicating success
   */
  delete(id: number): Promise<boolean>;

  /**
   * Counts total number of users
   * @returns Promise with the count
   */
  count(): Promise<number>;

  /**
   * Checks if a user with given email exists
   * @param email - User email
   * @returns Promise with boolean indicating existence
   */
  existsByEmail(email: string): Promise<boolean>;
}
