import { body } from "express-validator";

/**
 * Auth Request Validators
 * Validates authentication endpoints
 */
export const authValidators = {
  /**
   * Login validation
   * Expects: email, password
   */
  login: [
    body("email")
      .trim()
      .isEmail()
      .withMessage("Valid email is required")
      .normalizeEmail(),
    body("password")
      .trim()
      .isLength({ min: 8 })
      .withMessage("Password must be at least 8 characters"),
  ],

  /**
   * Register validation
   * Expects: name, email, password
   */
  register: [
    body("name")
      .trim()
      .isLength({ min: 2, max: 255 })
      .withMessage("Name must be between 2 and 255 characters")
      .escape(),
    body("email")
      .trim()
      .isEmail()
      .withMessage("Valid email is required")
      .normalizeEmail(),
    body("password")
      .trim()
      .isLength({ min: 8 })
      .withMessage("Password must be at least 8 characters")
      .matches(/[A-Z]/)
      .withMessage("Password must contain at least one uppercase letter")
      .matches(/[a-z]/)
      .withMessage("Password must contain at least one lowercase letter")
      .matches(/[0-9]/)
      .withMessage("Password must contain at least one number"),
  ],

  /**
   * Refresh token validation
   * Expects: token
   */
  refreshToken: [
    body("token").trim().notEmpty().withMessage("Token is required"),
  ],
};
