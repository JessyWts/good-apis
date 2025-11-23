/**
 * Test Setup
 * Global test configuration and setup
 */

// Set test environment
process.env.NODE_ENV = 'test';
process.env.LOG_LEVEL = 'silent'; // Silence logs during tests

// Set test database configuration
process.env.DB_HOST = 'localhost';
process.env.DB_PORT = '5432';
process.env.DB_NAME = 'good_apis_test';
process.env.DB_USER = 'api_user';
process.env.DB_PASSWORD = 'api_password';

// Set test JWT secret
process.env.JWT_SECRET = 'test-secret-key';

// Global test timeout
jest.setTimeout(10000);