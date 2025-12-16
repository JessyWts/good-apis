import { Router } from "express";
import { AuthController } from "../controllers/AuthController";
import { IUserRepository } from "@domain/repositories/IUserRepository";

/**
 * Auth Routes
 * Defines all authentication-related endpoints
 */
export function createAuthRoutes(userRepository: IUserRepository): Router {
  const router = Router();
  const authController = new AuthController(userRepository);

  /**
   * @route   POST /api/auth/login
   * @desc    Authenticate user with email and password
   * @access  Public
   */
  router.post("/login", (req, res) => authController.login(req, res));

  /**
   * @route   POST /api/auth/logout
   * @desc    Logout user and invalidate tokens
   * @access  Public
   */
  router.post("/logout", authController.logout);

  /**
   * @route   POST /api/auth/register
   * @desc    Create a new user account
   * @access  Public
   */
  router.post("/register", (req, res) => authController.register(req, res));

  /**
   * @route   POST /api/auth/refresh-token
   * @desc    Generate a new access token
   * @access  Public
   */
  router.post("/refresh", (req, res) => authController.refreshToken(req, res));

  return router;
}
