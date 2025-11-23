import pino from 'pino';

/**
 * Logger Configuration
 * Uses pino for high-performance structured logging
 * Follows logging standards defined in the documentation
 */

const isDev = process.env.NODE_ENV === 'development';

export const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  transport: isDev
    ? {
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'SYS:standard',
          ignore: 'pid,hostname',
        },
      }
    : undefined,
  base: {
    env: process.env.NODE_ENV,
  },
   // Timestamp format
  timestamp: () => `,"time":"${new Date().toISOString()}"`,

  // Serialize errors properly
  serializers: {
    err: pino.stdSerializers.err,
    error: pino.stdSerializers.err,
    req: pino.stdSerializers.req,
    res: pino.stdSerializers.res,
  },
});

/**
 * Creates a child logger with additional context
 */
export function createLogger(context: Record<string, any>) {
  return logger.child(context);
}
