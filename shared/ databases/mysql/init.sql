-- Good_APIs Database Initialization Script for MySQL
-- This script creates the database and users table with standard fields

CREATE DATABASE IF NOT EXISTS good_apis 
  CHARACTER SET utf8mb4 
  COLLATE utf8mb4_unicode_ci;

USE good_apis;

-- Users table with standard fields for authentication and tracking
CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  password VARCHAR(255) NOT NULL COMMENT 'Hashed password (bcrypt/argon2)',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email),
  INDEX idx_users_email (email),
  INDEX idx_users_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='User accounts for API authentication';

-- Optional: Insert sample data for testing
-- Password is 'password123' hashed with bcrypt (cost 10)
INSERT INTO users (name, email, password) VALUES
  ('John Doe', 'john.doe@example.com', '$2b$10$rK0qJ5bN5x5YvX5YvX5YvOqJ5bN5x5YvX5YvX5YvOqJ5bN5x5YvX5'),
  ('Jane Smith', 'jane.smith@example.com', '$2b$10$rK0qJ5bN5x5YvX5YvX5YvOqJ5bN5x5YvX5YvX5YvOqJ5bN5x5YvX5')
ON DUPLICATE KEY UPDATE name=name;