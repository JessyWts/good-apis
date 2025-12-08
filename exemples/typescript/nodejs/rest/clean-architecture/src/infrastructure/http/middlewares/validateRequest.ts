import { Request, Response, NextFunction } from "express";
import { validationResult, ValidationChain } from "express-validator";
import { AppError } from "@shared/errors/AppError";

/**
 * Request Validator Middleware
 * Validates request data using express-validator
 * Returns structured validation errors
 */
export const validateRequest = (validations: ValidationChain[]) => {
  return async (req: Request, _res: Response, next: NextFunction) => {
    try {
      // Execute all validations
      await Promise.all(validations.map((validation) => validation.run(req)));

      // Check for validation errors
      const errors = validationResult(req);

      if (errors.isEmpty()) {
        return next();
      }

      // Format validation errors
      const formattedErrors = errors.array().map((error) => ({
        field: error.type === "field" ? (error as any).path : "unknown",
        message: error.msg,
        value: error.type === "field" ? (error as any).value : undefined,
      }));

      // Throw validation error
      throw AppError.validationError("Request validation failed", {
        errors: formattedErrors,
      });
    } catch (error) {
      next(error);
    }
  };
};
