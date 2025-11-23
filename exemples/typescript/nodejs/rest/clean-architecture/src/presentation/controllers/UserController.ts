import { Request, Response } from 'express';
import { CreateUser } from '../../application/use-cases/CreateUser';
import { GetUser } from '../../application/use-cases/GetUser';
import { GetAllUsers } from '../../application/use-cases/GetAllUsers';
import { UpdateUser } from '../../application/use-cases/UpdateUser';
import { DeleteUser } from '../../application/use-cases/DeleteUser';
import { asyncHandler } from '../../shared/utils/asyncHandler';
import { logger } from '../../shared/utils/logger';

/**
 * UserController
 * Handles HTTP requests for user-related endpoints
 * Thin controller that delegates to use cases
 */
export class UserController {
  constructor(
    private readonly createUser: CreateUser,
    private readonly getUser: GetUser,
    private readonly getAllUsers: GetAllUsers,
    private readonly updateUser: UpdateUser,
    private readonly deleteUser: DeleteUser
  ) {}

  /**
   * POST /api/users
   * Creates a new user
   */
  create = asyncHandler(async (req: Request, res: Response) => {
    const { name, email, password } = req.body;

    logger.info({ email }, 'Creating new user');

    const user = await this.createUser.execute({ name, email, password });

    res.status(201).json({
      success: true,
      data: user,
      message: 'User created successfully',
    });
  });

  /**
   * GET /api/users/:id
   * Retrieves a user by ID
   */
  getById = asyncHandler(async (req: Request, res: Response) => {
    const id = parseInt(req.params.id, 10);

    logger.info({ userId: id }, 'Fetching user by ID');

    const user = await this.getUser.execute(id);

    res.status(200).json({
      success: true,
      data: user,
    });
  });

  /**
   * GET /api/users
   * Retrieves all users with pagination
   */
  getAll = asyncHandler(async (req: Request, res: Response) => {
    const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : undefined;
    const offset = req.query.offset ? parseInt(req.query.offset as string, 10) : undefined;

    logger.info({ limit, offset }, 'Fetching all users');

    const result = await this.getAllUsers.execute(limit, offset);

    res.status(200).json({
      success: true,
      data: result.users,
      pagination: result.pagination,
    });
  });

  /**
   * PUT /api/users/:id
   * Updates an existing user
   */
  update = asyncHandler(async (req: Request, res: Response) => {
    const id = parseInt(req.params.id, 10);
    const { name, email, password } = req.body;

    logger.info({ userId: id }, 'Updating user');

    const user = await this.updateUser.execute(id, { name, email, password });

    res.status(200).json({
      success: true,
      data: user,
      message: 'User updated successfully',
    });
  });

  /**
   * DELETE /api/users/:id
   * Deletes a user
   */
  delete = asyncHandler(async (req: Request, res: Response) => {
    const id = parseInt(req.params.id, 10);

    logger.info({ userId: id }, 'Deleting user');

    await this.deleteUser.execute(id);

    res.status(200).json({
      success: true,
      message: 'User deleted successfully',
    });
  });
}