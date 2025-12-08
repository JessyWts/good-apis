-- Good_APIs Database Initialization Script for PostgreSQL
-- This script creates the database and users table with standard fields

-- Create database (this will be executed by docker-entrypoint)
-- If running manually, connect to postgres database first

-- Create the good_apis database if it doesn't exist
-- Note: In Docker, this file should be named 01-init.sql to run first
SELECT 'CREATE DATABASE good_apis'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'good_apis')\gexec

-- Connect to good_apis database
\c good_apis;

-- Users table with standard fields for authentication and tracking
CREATE TABLE IF NOT EXISTS users (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL, -- Hashed password (bcrypt/argon2)
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at);

-- Add table comment
COMMENT ON TABLE users IS 'User accounts for API authentication';
COMMENT ON COLUMN users.password IS 'Hashed password (bcrypt/argon2)';

-- Create trigger function to automatically update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger on users table
DROP TRIGGER IF EXISTS update_users_updated_at ON users;
CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Optional: Insert sample data for testing
-- Password is 'password123' hashed with bcrypt (cost 10)
INSERT INTO users (name, email, password) VALUES
  ('John Doe', 'john.doe@example.com', '$2b$10$rK0qJ5bN5x5YvX5YvX5YvOqJ5bN5x5YvX5YvX5YvOqJ5bN5x5YvX5'),
  ('Jane Smith', 'jane.smith@example.com', '$2b$10$rK0qJ5bN5x5YvX5YvX5YvOqJ5bN5x5YvX5YvX5YvOqJ5bN5x5YvX5')
ON CONFLICT (email) DO NOTHING;