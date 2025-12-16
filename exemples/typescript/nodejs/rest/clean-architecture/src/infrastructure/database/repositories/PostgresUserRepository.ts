import { IUserRepository } from "@domain/repositories/IUserRepository";
import { User } from "@domain/entities/User";
import { PostgresConnection } from "../PostgresConnection";
import { logger } from "@shared/utils/logger";
import { Roles } from "@domain/entities/Role";

/**
 * PostgresUserRepository
 * PostgreSQL implementation of IUserRepository
 * Handles all database operations for User entity
 */
export class PostgresUserRepository implements IUserRepository {
  private db: PostgresConnection;

  constructor() {
    this.db = PostgresConnection.getInstance();
  }

  /**
   * Creates a new user in the database
   */
  async create(
    user: Omit<User, "id" | "createdAt" | "updatedAt">
  ): Promise<User> {
    const query = `
      INSERT INTO users (name, email, password)
      VALUES ($1, $2, $3)
      RETURNING id, name, email, password, is_active as "isActive", roles, created_at as "createdAt", updated_at as "updatedAt"
    `;

    try {
      const result = await this.db.query(query, [
        user.name,
        user.email,
        user.password,
      ]);
      const row = result.rows[0];

      logger.info(
        { userId: row.id, email: row.email },
        "User created successfully"
      );

      return new User(
        row.id,
        row.name,
        row.email,
        row.password,
        row.roles || [],
        Boolean(row.isActive),
        new Date(row.createdAt),
        new Date(row.updatedAt)
      );
    } catch (error: any) {
      // Check for unique constraint violation (duplicate email)
      if (error.code === "23505" && error.constraint === "uq_users_email") {
        logger.warn(
          { email: user.email },
          "Attempted to create user with duplicate email"
        );
        throw new Error("User with this email already exists");
      }
      logger.error({ error, email: user.email }, "Failed to create user");
      throw error;
    }
  }

  /**
   * Finds a user by their ID
   */
  async findById(id: number): Promise<User | null> {
    const query = `
      SELECT id, name, email, password, is_active as "isActive", roles, created_at as "createdAt", updated_at as "updatedAt", last_login as "lastLogin"
      FROM users
      WHERE id = $1
    `;

    try {
      const result = await this.db.query(query, [id]);

      if (result.rows.length === 0) {
        return null;
      }

      const row = result.rows[0];
      return new User(
        row.id,
        row.name,
        row.email,
        row.password,
        row.roles || [],
        Boolean(row.isActive),
        new Date(row.createdAt),
        new Date(row.updatedAt),
        row.lastLogin ? new Date(row.lastLogin) : undefined
      );
    } catch (error) {
      logger.error({ error, userId: id }, "Failed to find user by ID");
      throw error;
    }
  }

  /**
   * Finds a user by their email address
   */
  async findByEmail(email: string): Promise<User | null> {
    const query = `
      SELECT id, name, email, password, is_active as "isActive", roles, created_at as "createdAt", updated_at as "updatedAt", last_login as "lastLogin"
      FROM users
      WHERE email = $1
    `;

    try {
      const result = await this.db.query(query, [email]);

      if (result.rows.length === 0) {
        return null;
      }

      const row = result.rows[0];
      return new User(
        row.id,
        row.name,
        row.email,
        row.password,
        row.roles || [],
        Boolean(row.isActive),
        new Date(row.createdAt),
        new Date(row.updatedAt),
        row.lastLogin ? new Date(row.lastLogin) : undefined
      );
    } catch (error) {
      logger.error({ error, email }, "Failed to find user by email");
      throw error;
    }
  }

  /**
   * Retrieves all users with pagination
   */
  async findAll(limit: number = 20, offset: number = 0): Promise<User[]> {
    const query = `
      SELECT id, name, email, password, is_active as "isActive", roles, created_at as "createdAt", updated_at as "updatedAt", last_login as "lastLogin"
      FROM users
      ORDER BY created_at DESC
      LIMIT $1 OFFSET $2
    `;

    try {
      const result = await this.db.query(query, [limit, offset]);

      return result.rows.map(
        (row) =>
          new User(
            row.id,
            row.name,
            row.email,
            row.password,
            row.roles || [],
            Boolean(row.isActive),
            new Date(row.createdAt),
            new Date(row.updatedAt),
            row.lastLogin ? new Date(row.lastLogin) : undefined
          )
      );
    } catch (error) {
      logger.error({ error, limit, offset }, "Failed to find all users");
      throw error;
    }
  }

  /**
   * Updates an existing user
   */
  async update(
    id: number,
    userData: Partial<Omit<User, "id" | "createdAt">>
  ): Promise<User | null> {
    // Build dynamic UPDATE query based on provided fields
    const fields: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (userData.name !== undefined) {
      fields.push(`name = $${paramIndex++}`);
      values.push(userData.name);
    }

    if (userData.email !== undefined) {
      fields.push(`email = $${paramIndex++}`);
      values.push(userData.email);
    }

    if (userData.password !== undefined) {
      fields.push(`password = $${paramIndex++}`);
      values.push(userData.password);
    }

    // Always update updated_at timestamp
    fields.push(`updated_at = NOW()`);

    if (fields.length === 1) {
      // Only updated_at would be updated, return existing user
      return this.findById(id);
    }

    values.push(id);

    const query = `
      UPDATE users
      SET ${fields.join(", ")}
      WHERE id = $${paramIndex}
      RETURNING id, name, email, password, is_active as "isActive", roles, created_at as "createdAt", updated_at as "updatedAt"
    `;

    try {
      const result = await this.db.query(query, values);

      if (result.rows.length === 0) {
        return null;
      }

      const row = result.rows[0];
      logger.info({ userId: row.id }, "User updated successfully");

      return new User(
        row.id,
        row.name,
        row.email,
        row.password,
        row.roles || [],
        Boolean(row.isActive),
        new Date(row.createdAt),
        new Date(row.updatedAt)
      );
    } catch (error: any) {
      // Check for unique constraint violation
      if (error.code === "23505" && error.constraint === "uq_users_email") {
        logger.warn(
          { userId: id, email: userData.email },
          "Attempted to update with duplicate email"
        );
        throw new Error("Email is already taken by another user");
      }
      logger.error({ error, userId: id }, "Failed to update user");
      throw error;
    }
  }

  /**
   * Deletes a user from the database
   */
  async delete(id: number): Promise<boolean> {
    const query = `
      DELETE FROM users
      WHERE id = $1
      RETURNING id
    `;

    try {
      const result = await this.db.query(query, [id]);
      const deleted = result.rowCount !== null && result.rowCount > 0;

      if (deleted) {
        logger.info({ userId: id }, "User deleted successfully");
      }

      return deleted;
    } catch (error) {
      logger.error({ error, userId: id }, "Failed to delete user");
      throw error;
    }
  }

  /**
   * Counts total number of users
   */
  async count(): Promise<number> {
    const query = "SELECT COUNT(*) as count FROM users";

    try {
      const result = await this.db.query(query);
      return parseInt(result.rows[0].count, 10);
    } catch (error) {
      logger.error({ error }, "Failed to count users");
      throw error;
    }
  }

  /**
   * Checks if a user with given email exists
   */
  async existsByEmail(email: string): Promise<boolean> {
    const query =
      "SELECT EXISTS(SELECT 1 FROM users WHERE email = $1) as exists";

    try {
      const result = await this.db.query(query, [email]);
      return result.rows[0].exists;
    } catch (error) {
      logger.error({ error, email }, "Failed to check if user exists by email");
      throw error;
    }
  }

  /**
   * Updates the password of a user
   */
  async updatePassword(id: number, newPassword: string): Promise<boolean> {
    const query = `
      UPDATE users
      SET password = $1, updated_at = NOW()
      WHERE id = $2
      RETURNING id
    `;

    try {
      const result = await this.db.query(query, [newPassword, id]);
      const updated = result.rowCount !== null && result.rowCount > 0;

      if (updated) {
        logger.info({ userId: id }, "User password updated successfully");
      }

      return updated;
    } catch (error) {
      logger.error({ error, userId: id }, "Failed to update user password");
      throw error;
    }
  }

  /**
   * Update user's last login timestamp
   */
  async updateLastLogin(id: number, lastLogin: Date): Promise<boolean> {
    const query = `
      UPDATE users
      SET last_login = $1, updated_at = NOW()
      WHERE id = $2
      RETURNING id
    `;

    try {
      const result = await this.db.query(query, [lastLogin, id]);
      const updated = result.rowCount !== null && result.rowCount > 0;

      if (updated) {
        logger.info({ userId: id }, "User last login updated successfully");
      }

      return updated;
    } catch (error) {
      logger.error({ error, userId: id }, "Failed to update user last login");
      throw error;
    }
  }

  /**
   * Updates the roles of a user
   */
  async updateRoles(id: number, roles: Roles[]): Promise<boolean> {
    const query = `
      UPDATE users
      SET roles = $1, updated_at = NOW()
      WHERE id = $2
      RETURNING id
    `;

    try {
      const result = await this.db.query(query, [roles, id]);
      const updated = result.rowCount !== null && result.rowCount > 0;

      if (updated) {
        logger.info({ userId: id }, "User roles updated successfully");
      }

      return updated;
    } catch (error) {
      logger.error({ error, userId: id }, "Failed to update user roles");
      throw error;
    }
  }
}
