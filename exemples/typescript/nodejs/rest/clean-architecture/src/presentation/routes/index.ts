import { Router } from "express";
import userRoutes from "./userRoutes";

const router = Router();

// User routes
router.use("/users", userRoutes);

// Health check route
router.get("/health", (_req, res) => {
  res.json({ message: "API is OK" , timeStamp: new Date().toISOString()});
});

export default router;