/**
 * Migration 001: Create Users Table
 * Initial users table with basic fields
 */

import { PoolClient } from "pg";

export const up = async (client: PoolClient) => {
  try {
    // Check if users table exists
    const tableExists = await client.query(`
      SELECT EXISTS (
        SELECT 1 FROM information_schema.tables 
        WHERE table_name = 'users'
      )
    `);

    if (!tableExists.rows[0].exists) {
      await client.query(`
        CREATE TABLE users (
          id SERIAL PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          email VARCHAR(255) NOT NULL UNIQUE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Create index on email for faster lookups
      await client.query(`
        CREATE INDEX idx_users_email ON users(email)
      `);

      console.log("✅ Migration 001 up: Created users table");
    } else {
      console.log(
        "⏭️  Migration 001 up: Users table already exists, skipping..."
      );
    }
  } catch (error) {
    console.error("❌ Error in migration 001 up:", error);
    throw error;
  }
};

export const down = async (client: PoolClient) => {
  try {
    // Check if users table exists
    const tableExists = await client.query(`
      SELECT EXISTS (
        SELECT 1 FROM information_schema.tables 
        WHERE table_name = 'users'
      )
    `);

    if (tableExists.rows[0].exists) {
      await client.query(`DROP TABLE IF EXISTS users CASCADE`);
      console.log("✅ Migration 001 down: Dropped users table");
    }
  } catch (error) {
    console.error("❌ Error in migration 001 down:", error);
    throw error;
  }
};
