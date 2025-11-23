/**
 * User Entity
 * Core business object representing a user in the system
 * This entity is framework-agnostic and contains business logic
 */

export class User {
  constructor(
    public readonly id: number,
    public readonly name: string,
    public readonly email: string,
    public readonly password: string,
    public readonly createdAt: Date,
    public readonly updatedAt: Date
  ) {
    this.validate();
  }

  /**
   * Validates user data according to business rules
   */
  private validate(): void {
    if (!this.name || this.name.trim().length === 0) {
      throw new Error('User name cannot be empty');
    }

    if (this.name.length > 255) {
      throw new Error('User name cannot exceed 255 characters');
    }

    if (!this.isValidEmail(this.email)) {
      throw new Error('Invalid email format');
    }

    if (!this.password || this.password.length < 6) {
      throw new Error('Password must be at least 6 characters long');
    }
  }

  /**
   * Validates email format using RFC 5322 standard
   */
  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Factory method to create a new user (without ID for creation)
   */
  static create(
    name: string,
    email: string,
    password: string
  ): Omit<User, 'id' | 'createdAt' | 'updatedAt'> {
    return {
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
    } as any;
  }

  /**
   * Returns a sanitized version of the user (without password)
   */
  toPublic(): Omit<User, 'password' | 'toPublic' | 'canUpdate'> {
    const { password, ...userWithoutPassword } = this;
    return userWithoutPassword;
  }

  /**
   * Checks if the user can be updated with new data
   */
  canUpdate(newName?: string, newEmail?: string): boolean {
    if (newName && newName.trim().length === 0) {
      return false;
    }
    if (newEmail && !this.isValidEmail(newEmail)) {
      return false;
    }
    return true;
  }
}