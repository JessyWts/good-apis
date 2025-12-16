import { Router } from "express";
import { createUserRoutes } from "./userRoutes";
import { createAuthRoutes } from "./authRoutes";
import { PostgresUserRepository } from "@infrastructure/database/repositories/PostgresUserRepository";

const router = Router();
const userRepository = new PostgresUserRepository();

// User routes
router.use("/users", createUserRoutes(userRepository));
router.use("/auth", createAuthRoutes(userRepository));

// Health check route
router.get("/health", (_req, res) => {
  res.json({ message: "API is OK", timestamp: new Date().toISOString() });
});

export default router;
