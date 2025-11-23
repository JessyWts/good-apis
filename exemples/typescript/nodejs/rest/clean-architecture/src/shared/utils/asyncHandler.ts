import { Request, Response, NextFunction } from 'express';

/**
 * Async Handler Wrapper
 * Eliminates the need for try-catch blocks in async route handlers
 * Automatically passes errors to the global error handler
 */
export const asyncHandler = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
