import { Request, Response } from "express";
import { Register } from "@application/use-cases/auth/Register";
import { Login } from "@application/use-cases/auth/Login";
import { RefreshToken } from "@application/use-cases/auth/RefreshToken";
import { IUserRepository } from "@domain/repositories/IUserRepository";
import { AppError } from "@shared/errors/AppError";

/**
 * Auth Controller
 * Handles authentication requests
 */
export class AuthController {
  constructor(private userRepository: IUserRepository) {}

  /**
   * Handle login request
   * POST /api/auth/login
   */
  login = async (req: Request, res: Response): Promise<void> => {
    try {
      const { email, password } = req.body;

      const loginUseCase = new Login(this.userRepository);
      const result = await loginUseCase.execute(email, password);

      res.status(200).json(result);
    } catch (error) {
      this.handleError(error, res);
    }
  };

  /**
   * Handle logout request
   * POST /api/auth/logout
   */
  logout = async (req: Request, res: Response): Promise<void> => {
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
      this.handleError(error, res);
    }
  };

  /**
   * Handle register request
   * POST /api/auth/register
   */
  register = async (req: Request, res: Response): Promise<void> => {
    try {
      const { name, email, password } = req.body;

      const registerUseCase = new Register(this.userRepository);
      const result = await registerUseCase.execute(name, email, password);

      res.status(201).json(result);
    } catch (error) {
      this.handleError(error, res);
    }
  };

  /**
   * Handle token refresh request
   * POST /api/auth/refresh-token
   */
  refreshToken = async (req: Request, res: Response): Promise<void> => {
    try {
      const { token } = req.body;

      const refreshTokenUseCase = new RefreshToken();
      const result = refreshTokenUseCase.execute(token);

      res.status(200).json(result);
    } catch (error) {
      this.handleError(error, res);
    }
  };

  private handleError(error: unknown, res: Response): void {
    if (error instanceof AppError) {
      res.status(error.statusCode).json({
        success: false,
        errorCode: error.errorCode,
        message: error.message,
      });
    } else if (error instanceof Error) {
      res.status(500).json({
        success: false,
        errorCode: "INTERNAL_ERROR",
        message: error.message,
      });
    } else {
      res.status(500).json({
        success: false,
        errorCode: "INTERNAL_ERROR",
        message: "An unexpected error occurred",
      });
    }
  }
}
