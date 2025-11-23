import rateLimit from 'express-rate-limit';
import { AppError } from '../../../shared/errors/AppError';

/**
 * Rate Limiter Middleware
 * Protects API from abuse by limiting requests per IP
 * Follows security best practices
 */

const windowMs = parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10); // 15 minutes
const maxRequests = parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10);

export const rateLimiter = rateLimit({
  windowMs,
  max: maxRequests,
  message: 'Too many requests from this IP, please try again later',
  standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
  legacyHeaders: false, // Disable `X-RateLimit-*` headers
  
  // Custom handler for rate limit exceeded
  handler: (req, res) => {
    const error = AppError.tooManyRequests(
      `Too many requests. Maximum ${maxRequests} requests per ${windowMs / 1000 / 60} minutes`
    );
    
    res.status(error.statusCode).json({
      status: error.statusCode,
      error: error.errorCode,
      message: error.message,
      request_id: (req as any).id || 'unknown',
      timestamp: new Date().toISOString(),
    });
  },

  // Skip successful requests (only count failed requests)
  skip: (_req, res) => res.statusCode < 400,

  // Key generator (by IP address)
  keyGenerator: (req) => {
    return req.ip || req.socket.remoteAddress || 'unknown';
  },
});