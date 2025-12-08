import { Application } from "express";
import request from "supertest";
import { createApp } from "../../../src/app";

describe("Health API Integration", () => {
  let app: Application;

  beforeAll(() => {
    // Initialize app
    app = createApp();
  });

  describe("Health Check", () => {
    it("should return healthy status", async () => {
      const response = await request(app).get("/api/health");

      expect(response.status).toBe(200);
      expect(response.body.message).toBe("API is OK");
      expect(response.body).toHaveProperty("timestamp");
    });
  });
});
