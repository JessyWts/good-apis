import { Request, Response, NextFunction } from "express";

import { Login } from "@application/use-cases/auth/Login";
import { RefreshToken } from "@application/use-cases/auth/RefreshToken";
import { Register } from "@application/use-cases/auth/Register";

/**
 * Auth Controller
 * Handles authentication requests
 */
export class AuthController {
  constructor(
    private loginUseCase: Login,
    private registerUseCase: Register,
    private refreshTokenUseCase: RefreshToken
  ) {}

  /**
   * Handle login request
   * POST /api/auth/login
   */
  login = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password } = req.body;

      const response = await this.loginUseCase.execute(email, password);

      res.status(200).json({
        status: 200,
        success: response.success,
        message: response.message,
        data: response.data,
        request_id: req.id,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Handle logout request
   * POST /api/auth/logout
   */
  logout = async (req: Request, res: Response, next: NextFunction) => {
    try {
      // For stateless JWT, logout can be handled on client side by deleting tokens.
      // If using token blacklisting, implement that logic here.

      res.status(200).json({
        status: 200,
        success: true,
        message: "Logged out successfully",
        data: null,
        request_id: req.id,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Handle register request
   * POST /api/auth/register
   */
  register = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { name, email, password } = req.body;

      const response = await this.registerUseCase.execute(
        name,
        email,
        password
      );

      res.status(201).json({
        status: 201,
        success: response.success,
        message: response.message,
        data: response.data,
        request_id: req.id,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Handle token refresh request
   * POST /api/auth/refresh-token
   */
  refreshToken = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { token } = req.body;

      const response = this.refreshTokenUseCase.execute(token);

      res.status(200).json({
        status: 200,
        success: response.success,
        message: response.message,
        data: response.data,
        request_id: req.id,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      next(error);
    }
  };
}
