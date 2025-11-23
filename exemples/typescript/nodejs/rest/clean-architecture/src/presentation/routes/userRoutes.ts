import { Router } from 'express';
import { UserFactory } from '../factories/UserFactory';
import { userValidators } from '../../infrastructure/http/validators/userValidators';
import { validateRequest } from '../../infrastructure/http/middlewares/validateRequest';

/**
 * User Routes
 * Defines all user-related endpoints
 * Follows RESTful conventions
 */
const router = Router();

// Create controller instance via factory
const userController = UserFactory.createUserController();

/**
 * @route   POST /api/users
 * @desc    Create a new user
 * @access  Public
 */
router.post(
  '/',
  userValidators.createUser,
  validateRequest(userValidators.createUser),
  userController.create
);

/**
 * @route   GET /api/users
 * @desc    Get all users with pagination
 * @access  Public
 */
router.get(
  '/',
  userValidators.pagination,
  validateRequest(userValidators.pagination),
  userController.getAll
);

/**
 * @route   GET /api/users/:id
 * @desc    Get user by ID
 * @access  Public
 */
router.get(
  '/:id',
  userValidators.userId,
  validateRequest(userValidators.userId),
  userController.getById
);

/**
 * @route   PUT /api/users/:id
 * @desc    Update user by ID
 * @access  Public
 */
router.put(
  '/:id',
  userValidators.updateUser,
  validateRequest(userValidators.updateUser),
  userController.update
);

/**
 * @route   DELETE /api/users/:id
 * @desc    Delete user by ID
 * @access  Public
 */
router.delete(
  '/:id',
  userValidators.userId,
  validateRequest(userValidators.userId),
  userController.delete
);

export default router;