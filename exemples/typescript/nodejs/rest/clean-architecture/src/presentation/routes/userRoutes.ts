import { Router } from "express";
import {
  AuthMiddleware,
  AuthenticatedRequest,
} from "../middlewares/AuthMiddleware";
import { IUserRepository } from "@domain/repositories/IUserRepository";
import { Response } from "express";
import { UserFactory } from "../factories/UserFactory";
import { userValidators } from "../../infrastructure/http/validators/userValidators";
import { validateRequest } from "../../infrastructure/http/middlewares/validateRequest";

/**
 * User Routes
 * Defines all user-related endpoints
 * Follows RESTful conventions
 */
export function createUserRoutes(userRepository: IUserRepository): Router {
  const router = Router();

  // Create controller instance via factory
  const userController = UserFactory.createUserController();

  /**
   * @route   POST /api/users
   * @desc    Create a new user
   * @access  Public
   */
  router.post(
    "/",
    validateRequest(userValidators.createUser),
    userController.create
  );

  /**
   * @route   GET /api/users
   * @desc    Get all users with pagination
   * @access  Public
   */
  router.get(
    "/",
    validateRequest(userValidators.pagination),
    userController.getAll
  );

  /**
   * @route   GET /api/users/profile
   * @desc    Get authenticated user profile
   * @access  Private
   */
  router.get(
    "/profile",
    AuthMiddleware,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const userId = req.user?.id;

        if (!userId) {
          return res.status(401).json({
            success: false,
            errorCode: "UNAUTHORIZED",
            message: "User ID not found",
          });
        }

        const user = await userRepository.findById(userId);

        if (!user) {
          return res.status(404).json({
            success: false,
            errorCode: "NOT_FOUND",
            message: "User not found",
          });
        }

        return res.status(200).json({
          success: true,
          data: {
            id: user.id,
            name: user.name,
            email: user.email,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
          },
        });
      } catch (error) {
        return res.status(500).json({
          success: false,
          errorCode: "INTERNAL_ERROR",
          message: "Internal server error",
        });
      }
    }
  );

  /**
   * @route   GET /api/users/:id
   * @desc    Get user by ID
   * @access  Public
   */
  router.get(
    "/:id",
    validateRequest(userValidators.userId),
    userController.getById
  );

  /**
   * @route   PUT /api/users/:id
   * @desc    Update user by ID
   * @access  Public
   */
  router.put(
    "/:id",
    validateRequest(userValidators.updateUser),
    userController.update
  );

  /**
   * @route   DELETE /api/users/:id
   * @desc    Delete user by ID
   * @access  Public
   */
  router.delete(
    "/:id",
    validateRequest(userValidators.userId),
    userController.delete
  );

  return router;
}
