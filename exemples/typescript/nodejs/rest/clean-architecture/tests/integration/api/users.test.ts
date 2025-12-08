import request from "supertest";
import { Application } from "express";
import { createApp } from "../../../src/app";
import { PostgresConnection } from "../../../src/infrastructure/database/PostgresConnection";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
} from "@jest/globals";

/**
 * Users API Integration Tests
 * Tests complete HTTP request/response cycle with real database
 */
describe("Users API Integration Tests", () => {
  let app: Application;
  let db: PostgresConnection;

  let userTest = {
    name: "Test User",
    email: "test.user@mail.fr",
    password: "testpassword123@",
  };

  beforeAll(async () => {
    // Initialize app and database
    app = createApp();
    db = PostgresConnection.getInstance();
    await db.connect();
  });

  afterAll(async () => {
    // Clean up and close connections
    await db.disconnect();
  });

  beforeEach(async () => {
    // Clean users table before each test
    await db.query("DELETE FROM users");
  });

  describe("POST /api/users", () => {
    it("should create a new user", async () => {
      const response = await request(app).post("/api/users").send(userTest);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toMatchObject({
        id: response.body.data.id,
        name: userTest.name,
        email: userTest.email,
      });
      expect(response.body.data).toHaveProperty("createdAt");
      expect(response.body.data).toHaveProperty("updatedAt");
      expect(response.body.data).not.toHaveProperty("password");
    });

    it("should return 409 when email already exists", async () => {
      // Create first user
      await request(app).post("/api/users").send({
        name: userTest.name,
        email: userTest.email,
        password: userTest.password,
      });

      // Try to create duplicate
      const response = await request(app).post("/api/users").send({
        name: "Jane Doe",
        email: userTest.email,
        password: "password456",
      });

      expect(response.status).toBe(409);
      expect(response.body.error).toBe("CONFLICT");
    });

    it("should return 400 for invalid email", async () => {
      const response = await request(app).post("/api/users").send({
        name: userTest.name,
        email: "invalid-email",
        password: userTest.password,
      });

      expect(response.status).toBe(400);
      expect(response.body.error).toBe("VALIDATION_ERROR");
    });

    it("should return 400 for short password", async () => {
      const response = await request(app).post("/api/users").send({
        name: userTest.name,
        email: userTest.email,
        password: "123",
      });

      expect(response.status).toBe(400);
      expect(response.body.error).toBe("VALIDATION_ERROR");
    });
  });

  describe("GET /api/users/:id", () => {
    it("should get user by id", async () => {
      // Create a user first
      const createResponse = await request(app).post("/api/users").send({
        name: userTest.name,
        email: userTest.email,
        password: userTest.password,
      });

      const userId = createResponse.body.data.id;

      // Get the user
      const response = await request(app).get(`/api/users/${userId}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toMatchObject({
        id: userId,
        name: userTest.name,
        email: userTest.email,
      });
    });

    it("should return 404 when user not found", async () => {
      const response = await request(app).get("/api/users/99999");

      expect(response.status).toBe(404);
      expect(response.body.error).toBe("NOT_FOUND");
    });

    it("should return 400 for invalid id", async () => {
      const response = await request(app).get("/api/users/invalid");

      expect(response.status).toBe(400);
      expect(response.body.error).toBe("VALIDATION_ERROR");
    });
  });

  describe("GET /api/users", () => {
    it("should get all users with pagination", async () => {
      // Create multiple users
      await request(app).post("/api/users").send({
        name: "User 1",
        email: "user1@example.com",
        password: "password123",
      });

      await request(app).post("/api/users").send({
        name: "User 2",
        email: "user2@example.com",
        password: "password123",
      });

      const response = await request(app).get("/api/users?limit=10&offset=0");

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(2);
      expect(response.body.pagination).toMatchObject({
        total: 2,
        limit: 10,
        offset: 0,
        hasMore: false,
      });
    });

    it("should handle pagination correctly", async () => {
      // Create 3 users
      for (let i = 1; i <= 3; i++) {
        await request(app)
          .post("/api/users")
          .send({
            name: `User ${i}`,
            email: `user${i}@example.com`,
            password: "password123",
          });
      }

      // Get first page
      const response1 = await request(app).get("/api/users?limit=2&offset=0");
      expect(response1.body.data).toHaveLength(2);
      expect(response1.body.pagination.hasMore).toBe(true);

      // Get second page
      const response2 = await request(app).get("/api/users?limit=2&offset=2");
      expect(response2.body.data).toHaveLength(1);
      expect(response2.body.pagination.hasMore).toBe(false);
    });

    it("should return 400 for invalid pagination params", async () => {
      const response = await request(app).get("/api/users?limit=-1&offset=-5");

      expect(response.status).toBe(400);
      expect(response.body.error).toBe("VALIDATION_ERROR");
      expect(response.body.details.errors[0]).toMatchObject({
        field: "limit",
        message: "Limit must be between 1 and 100",
        value: "-1",
      });
      expect(response.body.details.errors[1]).toMatchObject({
        field: "offset",
        message: "Offset must be a non-negative integer",
        value: "-5",
      });
    });
  });

  describe("PUT /api/users/:id", () => {
    it("should update user successfully", async () => {
      // Create a user
      const createResponse = await request(app).post("/api/users").send({
        name: "John Doe",
        email: "john@example.com",
        password: "password123",
      });

      const userId = createResponse.body.data.id;

      // Update the user
      const response = await request(app).put(`/api/users/${userId}`).send({
        name: "John Updated",
      });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe("John Updated");
      expect(response.body.data.email).toBe("john@example.com");
    });

    it("should return 404 when updating non-existent user", async () => {
      const response = await request(app).put("/api/users/99999").send({
        name: "Updated Name",
      });

      expect(response.status).toBe(404);
      expect(response.body.error).toBe("NOT_FOUND");
    });
  });

  describe("DELETE /api/users/:id", () => {
    it("should delete user successfully", async () => {
      // Create a user
      const createResponse = await request(app).post("/api/users").send({
        name: "John Doe",
        email: "john@example.com",
        password: "password123",
      });

      const userId = createResponse.body.data.id;

      // Delete the user
      const response = await request(app).delete(`/api/users/${userId}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      // Verify user is deleted
      const getResponse = await request(app).get(`/api/users/${userId}`);
      expect(getResponse.status).toBe(404);
    });

    it("should return 404 when deleting non-existent user", async () => {
      const response = await request(app).delete("/api/users/99999");

      expect(response.status).toBe(404);
      expect(response.body.error).toBe("NOT_FOUND");
    });

    it("should return 400 for invalid id", async () => {
      const response = await request(app).delete("/api/users/invalid");

      expect(response.status).toBe(400);
      expect(response.body.error).toBe("VALIDATION_ERROR");
    });
  });

  /**
   * DELETE /api/users/:id - Server Error (500) Scenarios Tests
   * Tests database/server failure scenarios
   */
  // describe("DELETE /api/users/:id - Server Error Scenarios", () => {
  //   let app: Application;
  //   let db: PostgresConnection;

  //   beforeAll(async () => {
  //     app = createApp();
  //     db = PostgresConnection.getInstance();
  //     await db.connect();
  //   });

  //   afterAll(async () => {
  //     await db.disconnect();
  //   });

  //   beforeEach(async () => {
  //     await db.query("DELETE FROM users");
  //   });

  //   it("should return 500 when database connection is lost during delete", async () => {
  //     // Create a user first
  //     const createResponse = await request(app).post("/api/users").send({
  //       name: "John Doe",
  //       email: "mail@toto.fr",
  //       password: "password123",
  //     });

  //     const userId = createResponse.body.data.id;

  //     // Drop the users table to simulate a database error
  //     try {
  //       await db.query("DROP TABLE users");
  //     } catch (error) {
  //       // Ignore if table doesn't exist
  //     }

  //     // Attempt to delete the user (will fail because table doesn't exist)
  //     const response = await request(app).delete(`/api/users/${userId}`);

  //     // Should return 500 Internal Server Error
  //     expect(response.status).toBe(500);
  //     expect(response.body.error).toBe("INTERNAL_SERVER_ERROR");
  //     expect(response.body.message).toContain("error");

  //     // Recreate the users table for cleanup
  //     await db.query(`
  //     CREATE TABLE users (
  //       id BIGSERIAL PRIMARY KEY,
  //       name VARCHAR(255) NOT NULL,
  //       email VARCHAR(255) NOT NULL UNIQUE,
  //       password VARCHAR(255) NOT NULL,
  //       created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  //       updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
  //     )
  //   `);

  //     // Create indexes
  //     await db.query("CREATE INDEX idx_users_email ON users(email)");
  //     await db.query("CREATE INDEX idx_users_created_at ON users(created_at)");
  //   });

  //   it("should return 500 when database query fails", async () => {
  //     // Attempt to query with invalid SQL will cause error at repository level
  //     // This simulates a malformed query or corrupted data

  //     // First, let's create a user
  //     const createResponse = await request(app).post("/api/users").send({
  //       name: "Jane Doe",
  //       email: "jane@example.com",
  //       password: "password456",
  //     });

  //     const userId = createResponse.body.data.id;

  //     // Now drop the table to break the delete operation
  //     await db.query("DROP TABLE IF EXISTS users CASCADE");

  //     // Try to delete - should fail
  //     const response = await request(app).delete(`/api/users/${userId}`);

  //     expect(response.status).toBe(500);
  //     expect(response.body.error).toBe("INTERNAL_SERVER_ERROR");

  //     // Recreate table for other tests
  //     await db.query(`
  //     CREATE TABLE users (
  //       id BIGSERIAL PRIMARY KEY,
  //       name VARCHAR(255) NOT NULL,
  //       email VARCHAR(255) NOT NULL UNIQUE,
  //       password VARCHAR(255) NOT NULL,
  //       created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  //       updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
  //     )
  //   `);

  //     await db.query("CREATE INDEX idx_users_email ON users(email)");
  //     await db.query("CREATE INDEX idx_users_created_at ON users(created_at)");
  //   });

  //   it("should handle gracefully when server recovers from error", async () => {
  //     // First: Drop table to cause error
  //     await db.query("DROP TABLE IF EXISTS users CASCADE");

  //     // Try to create a user (will fail)
  //     const failResponse = await request(app).post("/api/users").send({
  //       name: "Test User",
  //       email: "test@example.com",
  //       password: "password123",
  //     });

  //     expect(failResponse.status).toBe(500);

  //     // Now: Recreate table
  //     await db.query(`
  //     CREATE TABLE users (
  //       id BIGSERIAL PRIMARY KEY,
  //       name VARCHAR(255) NOT NULL,
  //       email VARCHAR(255) NOT NULL UNIQUE,
  //       password VARCHAR(255) NOT NULL,
  //       created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  //       updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
  //     )
  //   `);

  //     await db.query("CREATE INDEX idx_users_email ON users(email)");
  //     await db.query("CREATE INDEX idx_users_created_at ON users(created_at)");

  //     // Try again: Should work now
  //     const successResponse = await request(app).post("/api/users").send({
  //       name: "Test User",
  //       email: "test@example.com",
  //       password: "password123",
  //     });

  //     expect(successResponse.status).toBe(201);
  //     expect(successResponse.body.success).toBe(true);
  //   });

  //   it("should return 500 with proper error details when constraint violation happens unexpectedly", async () => {
  //     // Create first user
  //     const user1 = await request(app).post("/api/users").send({
  //       name: "User One",
  //       email: "user1@example.com",
  //       password: "password123",
  //     });

  //     // Manually insert same email with raw query (bypasses app validation)
  //     // This creates a constraint violation scenario
  //     try {
  //       await db.query(
  //         "INSERT INTO users (name, email, password) VALUES ($1, $2, $3)",
  //         ["User Two", "user1@example.com", "hashedpass"]
  //       );
  //     } catch (error) {
  //       // Constraint violation - this is expected in this test
  //     }

  //     // Now if we try to update or delete related operations, it might fail
  //     // The server should handle this gracefully and return 500
  //     const response = await request(app).get("/api/users");

  //     // Should still work and return users
  //     expect(response.status).toBe(200);
  //     expect(response.body.success).toBe(true);
  //   });
  // });
});
