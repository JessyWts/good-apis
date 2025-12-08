import { body, param, query } from "express-validator";

/**
 * User Validators
 * Defines validation rules for user-related endpoints
 */

export const userValidators = {
  /**
   * Validates user creation request
   */
  createUser: [
    body("name")
      .trim()
      .notEmpty()
      .withMessage("Name is required")
      .isLength({ min: 1, max: 255 })
      .withMessage("Name must be between 1 and 255 characters"),

    body("email")
      .trim()
      .notEmpty()
      .withMessage("Email is required")
      .isEmail()
      .withMessage("Email must be valid")
      .normalizeEmail()
      .isLength({ max: 255 })
      .withMessage("Email must not exceed 255 characters"),

    body("password")
      .notEmpty()
      .withMessage("Password is required")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters long")
      .isLength({ max: 255 })
      .withMessage("Password must not exceed 255 characters"),
  ],

  /**
   * Validates user update request
   */
  updateUser: [
    param("id")
      .isInt({ min: 1 })
      .withMessage("User ID must be a positive integer"),

    body("name")
      .optional()
      .trim()
      .notEmpty()
      .withMessage("Name cannot be empty if provided")
      .isLength({ min: 1, max: 255 })
      .withMessage("Name must be between 1 and 255 characters"),

    body("email")
      .optional()
      .trim()
      .notEmpty()
      .withMessage("Email cannot be empty if provided")
      .isEmail()
      .withMessage("Email must be valid")
      .normalizeEmail()
      .isLength({ max: 255 })
      .withMessage("Email must not exceed 255 characters"),

    body("password")
      .optional()
      .notEmpty()
      .withMessage("Password cannot be empty if provided")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters long")
      .isLength({ max: 255 })
      .withMessage("Password must not exceed 255 characters"),

    // At least one field must be provided
    body().custom((_value, { req }) => {
      if (!req.body.name && !req.body.email && !req.body.password) {
        throw new Error(
          "At least one field (name, email, or password) must be provided"
        );
      }
      return true;
    }),
  ],

  /**
   * Validates user ID parameter
   */
  userId: [
    param("id")
      .isInt({ min: 1, gt: 0 })
      .withMessage("User ID must be a positive integer"),
  ],

  /**
   * Validates pagination query parameters
   */
  pagination: [
    query("limit")
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage("Limit must be between 1 and 100")
      .toInt(),

    query("offset")
      .optional()
      .isInt({ min: 0 })
      .withMessage("Offset must be a non-negative integer")
      .toInt(),
  ],
};
