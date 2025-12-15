/**
 * Database Migration: Add Authentication Columns
 *
 * This migration adds authentication-related columns to the users table:
 * - password: Hashed password for user authentication
 * - roles: Array of roles (stored as JSONB)
 * - is_active: Boolean flag to allow account deactivation
 * - last_login: Timestamp of last login
 *
 * Environment: Both development and production
 * Reversible: Yes
 */

import { PoolClient } from "pg";

export const up = async (client: PoolClient) => {
  try {
    // Check if password column already exists
    const hasPasswordColumn = await client.query(`
      SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'users' 
        AND column_name = 'password'
      )
    `);

    if (!hasPasswordColumn.rows[0].exists) {
      // Add all authentication columns
      await client.query(`
        ALTER TABLE users
        ADD COLUMN password VARCHAR(255) NOT NULL DEFAULT '',
        ADD COLUMN roles JSONB NOT NULL DEFAULT '["USER"]'::jsonb,
        ADD COLUMN is_active BOOLEAN NOT NULL DEFAULT true,
        ADD COLUMN last_login TIMESTAMP NULL,
        ADD CONSTRAINT email_unique UNIQUE(email)
      `);

      // Create index on is_active for filtering active users
      await client.query(`
        CREATE INDEX idx_users_is_active ON users(is_active)
      `);

      // Create index on last_login for user activity tracking
      await client.query(`
        CREATE INDEX idx_users_last_login ON users(last_login)
      `);

      // Create GIN index on roles for faster JSONB searches
      await client.query(`
        CREATE INDEX idx_users_roles ON users USING GIN(roles)
      `);

      console.log(
        "✅ Migration 002 up: Added authentication columns to users table"
      );
    } else {
      console.log(
        "⏭️  Migration 002 up: Authentication columns already exist, skipping..."
      );
    }
  } catch (error) {
    console.error("❌ Error in migration 002 up:", error);
    throw error;
  }
};

export const down = async (client: PoolClient) => {
  try {
    // Check if users table exists before dropping columns
    const tableExists = await client.query(`
      SELECT EXISTS (
        SELECT 1 FROM information_schema.tables 
        WHERE table_name = 'users'
      )
    `);

    if (tableExists.rows[0].exists) {
      // Drop indexes first (safer approach)
      await client.query(`
        DROP INDEX IF EXISTS idx_users_is_active CASCADE
      `);

      await client.query(`
        DROP INDEX IF EXISTS idx_users_last_login CASCADE
      `);

      await client.query(`
        DROP INDEX IF EXISTS idx_users_roles CASCADE
      `);

      // Drop constraint and columns
      await client.query(`
        ALTER TABLE users
        DROP CONSTRAINT IF EXISTS email_unique,
        DROP COLUMN IF EXISTS password,
        DROP COLUMN IF EXISTS roles,
        DROP COLUMN IF EXISTS is_active,
        DROP COLUMN IF EXISTS last_login
      `);

      console.log(
        "✅ Migration 002 down: Removed authentication columns from users table"
      );
    }
  } catch (error) {
    console.error("❌ Error in migration 002 down:", error);
    throw error;
  }
};
