import { Router } from "express";
import userRoutes from "./userRoutes";
import authRoutes from "./authRoutes";

const router = Router();

// User routes
router.use("/users", userRoutes);
router.use("/auth", authRoutes);

// Health check route
router.get("/health", (_req, res) => {
  res.json({ message: "API is OK", timestamp: new Date().toISOString() });
});

export default router;
