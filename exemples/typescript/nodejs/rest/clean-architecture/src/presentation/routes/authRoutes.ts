import { Router } from "express";

import { AuthController } from "@presentation/controllers/AuthController";
import { authValidators } from "@infrastructure/http/validators/authValidators";
import { validateRequest } from "@infrastructure/http/middlewares/validateRequest";
import { PostgresUserRepository } from "@infrastructure/database/repositories/PostgresUserRepository";
import { Login } from "@application/use-cases/auth/Login";
import { RefreshToken } from "@application/use-cases/auth/RefreshToken";
import { Register } from "@application/use-cases/auth/Register";

/**
 * Auth Routes
 * Defines all authentication-related endpoints
 */
const router = Router();

// Initialize dependencies
const userRepository = new PostgresUserRepository();
const loginUseCase = new Login(userRepository);
const registerUseCase = new Register(userRepository);
const refreshTokenUseCase = new RefreshToken();

// Create controller instance
const authController = new AuthController(
  loginUseCase,
  registerUseCase,
  refreshTokenUseCase
);

/**
 * @route   POST /api/auth/login
 * @desc    Authenticate user with email and password
 * @access  Public
 */
router.post(
  "/login",
  validateRequest(authValidators.login),
  authController.login
);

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
router.post(
  "/register",
  validateRequest(authValidators.register),
  authController.register
);

/**
 * @route   POST /api/auth/refresh-token
 * @desc    Generate a new access token
 * @access  Public
 */
router.post(
  "/refresh-token",
  validateRequest(authValidators.refreshToken),
  authController.refreshToken
);

export default router;
