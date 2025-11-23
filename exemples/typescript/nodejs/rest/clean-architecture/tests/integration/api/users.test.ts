import request from "supertest";
import { Application } from "express";
import { createApp } from "../../../src/app";
import { PostgresConnection } from "../../../src/infrastructure/database/PostgresConnection";

/**
 * Users API Integration Tests
 * Tests complete HTTP request/response cycle with real database
 */
describe("Users API Integration Tests", () => {
  let app: Application;
  let db: PostgresConnection;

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
      const response = await request(app).post("/api/users").send({
        name: "John Doe",
        email: "john@example.com",
        password: "password123",
      });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toMatchObject({
        id: expect.any(Number),
        name: "John Doe",
        email: "john@example.com",
      });
      expect(response.body.data).not.toHaveProperty("password");
    });

    it("should return 409 when email already exists", async () => {
      // Create first user
      await request(app).post("/api/users").send({
        name: "John Doe",
        email: "john@example.com",
        password: "password123",
      });

      // Try to create duplicate
      const response = await request(app).post("/api/users").send({
        name: "Jane Doe",
        email: "john@example.com",
        password: "password456",
      });

      expect(response.status).toBe(409);
      expect(response.body.error).toBe("CONFLICT");
    });

    it("should return 400 for invalid email", async () => {
      const response = await request(app).post("/api/users").send({
        name: "John Doe",
        email: "invalid-email",
        password: "password123",
      });

      expect(response.status).toBe(400);
      expect(response.body.error).toBe("VALIDATION_ERROR");
    });

    it("should return 400 for short password", async () => {
      const response = await request(app).post("/api/users").send({
        name: "John Doe",
        email: "john@example.com",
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
        name: "John Doe",
        email: "john@example.com",
        password: "password123",
      });

      const userId = createResponse.body.data.id;

      // Get the user
      const response = await request(app).get(`/api/users/${userId}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toMatchObject({
        id: userId,
        name: "John Doe",
        email: "john@example.com",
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
  });

  describe("Health Check", () => {
    it("should return healthy status", async () => {
      const response = await request(app).get("/api/health");

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("API is healthy");
    });
  });
});
