/**
 * AppError
 * Custom error class for application-specific errors
 * Follows the error handling patterns defined in the documentation
 */
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly errorCode: string;
  public readonly details?: any;
  public readonly isOperational: boolean;

  constructor(
    message: string,
    statusCode: number,
    errorCode: string = "INTERNAL_SERVER_ERROR",
    details?: any,
    isOperational: boolean = true
  ) {
    super(message);

    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.details = details;
    this.isOperational = isOperational;

    // Capture stack trace
    Error.captureStackTrace(this, this.constructor);

    Object.setPrototypeOf(this, new.target.prototype);
  }

  /**
   * Converts error to JSON format for API responses
   */
  toJSON() {
    return {
      status: this.statusCode,
      error: this.errorCode,
      message: this.message,
      ...(this.details && { details: this.details }),
    };
  }

  /**
   * Factory methods for common errors
   */
  static badRequest(message: string, details?: any): AppError {
    return new AppError(message, 400, "BAD_REQUEST", details);
  }

  static unauthorized(message = "Unauthorized"): AppError {
    return new AppError(message, 401, "UNAUTHORIZED");
  }

  static forbidden(message = "Forbidden"): AppError {
    return new AppError(message, 403, "FORBIDDEN");
  }

  static notFound(message = "Resource not found"): AppError {
    return new AppError(message, 404, "NOT_FOUND");
  }

  static conflict(message: string, details?: any): AppError {
    return new AppError(message, 409, "CONFLICT", details);
  }

  static validationError(message: string, details?: any): AppError {
    return new AppError(message, 400, "VALIDATION_ERROR", details);
  }

  static tooManyRequests(message = "Too many requests"): AppError {
    return new AppError(message, 429, "TOO_MANY_REQUESTS");
  }

  static internal(message = "Internal server error"): AppError {
    return new AppError(
      message,
      500,
      "INTERNAL_SERVER_ERROR",
      undefined,
      false
    );
  }
}
