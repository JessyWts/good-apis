// import request from "supertest";
// import { afterAll, beforeAll, describe, expect, it } from "@jest/globals";
// import { Application } from "express";

// import { createApp } from "../../../src/app";
// import { PostgresConnection } from "../../../src/infrastructure/database/PostgresConnection";

// describe("Authentication API Integration Tests", () => {
//   let app: Application;
//   let db: PostgresConnection;

//   beforeAll(async () => {
//     // Initialize app and database
//     app = createApp();
//     db = PostgresConnection.getInstance();
//     await db.connect();

//     // Clean up users table before tests
//     await db.query("DELETE FROM users WHERE email LIKE '%@test.example.com'");
//   });

//   afterAll(async () => {
//     // Clean up and close connections
//     await db.query("DELETE FROM users WHERE email LIKE '%@test.example.com'");
//     await db.disconnect();
//   });

//   const validUser = {
//     name: "John Doe",
//     email: "john@test.example.com",
//     password: "SecurePassword123",
//   };

//   let accessToken: string;
//   let userId: number;

//   describe("POST /api/auth/register", () => {
//     it("should return 201 and register a new user successfully", async () => {
//       const response = await request(app)
//         .post("/api/auth/register")
//         .send(validUser)
//         .expect(201);

//       expect(response.body.success).toBe(true);
//       expect(response.body.data).toHaveProperty("id");
//       expect(response.body.data.email).toBe(validUser.email);
//       expect(response.body.data).toHaveProperty("token");
//       expect(response.body.data).not.toHaveProperty("password");

//       accessToken = response.body.data.token;
//       userId = response.body.data.id;
//     });

//     it("should return 409 when email already exists", async () => {
//       const response = await request(app)
//         .post("/api/auth/register")
//         .send(validUser)
//         .expect(409);

//       expect(response.body.success).toBe(false);
//       expect(response.body.errorCode).toBe("CONFLICT");
//     });

//     it("should return 400 for missing name", async () => {
//       const response = await request(app)
//         .post("/api/auth/register")
//         .send({
//           email: "test@test.example.com",
//           password: "SecurePassword123",
//         })
//         .expect(400);

//       expect(response.body.errorCode).toBe("VALIDATION_ERROR");
//     });

//     it("should return 400 for invalid email format", async () => {
//       const response = await request(app)
//         .post("/api/auth/register")
//         .send({
//           name: "Test User",
//           email: "invalid-email",
//           password: "SecurePassword123",
//         })
//         .expect(400);

//       expect(response.body.errorCode).toBe("VALIDATION_ERROR");
//     });

//     it("should return 400 for short password", async () => {
//       const response = await request(app)
//         .post("/api/auth/register")
//         .send({
//           name: "Test User",
//           email: "test2@test.example.com",
//           password: "Short1",
//         })
//         .expect(400);

//       expect(response.body.errorCode).toBe("VALIDATION_ERROR");
//     });
//   });

//   describe("POST /api/auth/login", () => {
//     it("should return 200 and login with valid credentials", async () => {
//       const response = await request(app)
//         .post("/api/auth/login")
//         .send({
//           email: validUser.email,
//           password: validUser.password,
//         })
//         .expect(200);

//       expect(response.body.success).toBe(true);
//       expect(response.body.data).toHaveProperty("token");
//       expect(response.body.data.id).toBe(userId);
//     });

//     it("should return 401 with wrong password", async () => {
//       const response = await request(app)
//         .post("/api/auth/login")
//         .send({
//           email: validUser.email,
//           password: "WrongPassword123",
//         })
//         .expect(401);

//       expect(response.body.errorCode).toBe("UNAUTHORIZED");
//     });

//     it("should return 401 with non-existent email", async () => {
//       const response = await request(app)
//         .post("/api/auth/login")
//         .send({
//           email: "nonexistent@test.example.com",
//           password: "AnyPassword123",
//         })
//         .expect(401);

//       expect(response.body.errorCode).toBe("UNAUTHORIZED");
//     });

//     it("should return 400 for missing email", async () => {
//       const response = await request(app)
//         .post("/api/auth/login")
//         .send({
//           password: "SecurePassword123",
//         })
//         .expect(400);

//       expect(response.body.errorCode).toBe("VALIDATION_ERROR");
//     });
//   });

//   describe("POST /api/auth/refresh", () => {
//     it("should return 200 and refresh token with valid token", async () => {
//       const response = await request(app)
//         .post("/api/auth/refresh")
//         .send({ token: accessToken })
//         .expect(200);

//       expect(response.body.success).toBe(true);
//       expect(response.body.data).toHaveProperty("token");
//       expect(response.body.data.token).not.toBe(accessToken);
//     });

//     it("should return 400 for missing token", async () => {
//       const response = await request(app)
//         .post("/api/auth/refresh")
//         .send({})
//         .expect(400);

//       expect(response.body.errorCode).toBe("VALIDATION_ERROR");
//     });

//     it("should return 401 with invalid token", async () => {
//       const response = await request(app)
//         .post("/api/auth/refresh")
//         .send({ token: "invalid-token" })
//         .expect(401);

//       expect(response.body.errorCode).toBe("UNAUTHORIZED");
//     });
//   });

//   describe("Protected routes", () => {
//     it("should return 401 without token", async () => {
//       const response = await request(app).get("/api/users/profile").expect(401);

//       expect(response.body.success).toBe(false);
//     });

//     it("should return 401 with invalid token", async () => {
//       const response = await request(app)
//         .get("/api/users/profile")
//         .set("Authorization", "Bearer invalid-token")
//         .expect(401);

//       expect(response.body.errorCode).toBe("UNAUTHORIZED");
//     });

//     it("should return 200 with valid token", async () => {
//       const response = await request(app)
//         .get("/api/users/profile")
//         .set("Authorization", `Bearer ${accessToken}`)
//         .expect(200);

//       expect(response.body.id).toBe(userId);
//     });
//   });
// });
// TODO: Fix these tests
