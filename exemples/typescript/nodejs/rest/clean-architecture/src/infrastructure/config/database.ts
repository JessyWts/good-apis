import dotenv from 'dotenv';

dotenv.config();

/**
 * Database Configuration
 * Centralizes all database-related configuration
 */
export const databaseConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  database: process.env.DB_NAME || 'good_apis',
  user: process.env.DB_USER || 'api_user',
  password: process.env.DB_PASSWORD || 'api_password',
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
  max: parseInt(process.env.DB_POOL_MAX || '10', 10),
  min: parseInt(process.env.DB_POOL_MIN || '2', 10),
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
};

/**
 * Validates database configuration
 * @throws Error if configuration is invalid
 */
export function validateDatabaseConfig(): void {
  if (!databaseConfig.host) {
    throw new Error('Database host is required');
  }
  if (!databaseConfig.database) {
    throw new Error('Database name is required');
  }
  if (!databaseConfig.user) {
    throw new Error('Database user is required');
  }
  if (!databaseConfig.password) {
    throw new Error('Database password is required');
  }
}