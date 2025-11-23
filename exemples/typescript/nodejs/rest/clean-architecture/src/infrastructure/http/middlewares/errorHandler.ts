import { Request, Response, NextFunction } from 'express';
import { AppError } from '../../../shared/errors/AppError';
import { logger } from '../../../shared/utils/logger';

/**
 * Error Handler Middleware
 * Centralized error handling for the application
 * Follows error handling patterns from documentation
 */
export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  _next: NextFunction
) => {
  // Generate request ID if not present
  const requestId = (req as any).id || req.headers['x-request-id'] || 'unknown';

  // Default error values
  let statusCode = 500;
  let errorCode = 'INTERNAL_SERVER_ERROR';
  let message = 'An unexpected error occurred';
  let details: any = undefined;

  // Check if it's an AppError (operational error)
  if (err instanceof AppError) {
    statusCode = err.statusCode;
    errorCode = err.errorCode;
    message = err.message;
    details = err.details;

    // Log operational errors as warnings
    logger.warn(
      {
        requestId,
        method: req.method,
        url: req.url,
        statusCode,
        errorCode,
        message,
        details,
      },
      'Operational error occurred'
    );
  } else {
    // Log non-operational errors as errors with full stack trace
    logger.error(
      {
        requestId,
        method: req.method,
        url: req.url,
        error: err,
        stack: err.stack,
      },
      'Unexpected error occurred'
    );
  }

  // Build error response
  const errorResponse: any = {
    status: statusCode,
    error: errorCode,
    message,
    request_id: requestId,
    timestamp: new Date().toISOString(),
  };

  // Include details if present (validation errors, etc.)
  if (details) {
    errorResponse.details = details;
  }

  // Include stack trace in development mode (never in production)
  if (process.env.NODE_ENV === 'development' && !(err instanceof AppError)) {
    errorResponse.stack = err.stack;
  }

  // Send error response
  res.status(statusCode).json(errorResponse);
};