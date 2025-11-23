import dotenv from 'dotenv';
import { createApp } from './app';
import { PostgresConnection } from './infrastructure/database/PostgresConnection';
import { logger } from './shared/utils/logger';

// Load environment variables
dotenv.config();

const PORT = parseInt(process.env.PORT || '3000', 10);
const HOST = process.env.HOST || '0.0.0.0';

/**
 * Server Entry Point
 * Initializes database connection and starts Express server
 */
async function startServer() {
  try {
    // Initialize database connection
    logger.info('Connecting to PostgreSQL database...');
    const db = PostgresConnection.getInstance();
    await db.connect();
    logger.info('PostgreSQL database connected successfully');

    // Create Express application
    const app = createApp();

    // Start HTTP server
    const server = app.listen(PORT, HOST, () => {
      logger.info(
        {
          port: PORT,
          host: HOST,
          env: process.env.NODE_ENV || 'development',
        },
        'Server is running'
      );
      logger.info(`API available at http://${HOST}:${PORT}`);
      logger.info(`Health check: http://${HOST}:${PORT}/api/health`);
    });

    // Graceful shutdown handling
    const gracefulShutdown = async (signal: string) => {
      logger.info(`${signal} received, starting graceful shutdown`);

      // Stop accepting new connections
      server.close(async () => {
        logger.info('HTTP server closed');

        try {
          // Close database connection
          await db.disconnect();
          logger.info('Database connection closed');

          logger.info('Graceful shutdown completed');
          process.exit(0);
        } catch (error) {
          logger.error({ error }, 'Error during graceful shutdown');
          process.exit(1);
        }
      });

      // Force shutdown after 10 seconds
      setTimeout(() => {
        logger.error('Forced shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    // Listen for termination signals
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    // Handle uncaught errors
    process.on('uncaughtException', (error) => {
      logger.error({ error }, 'Uncaught exception');
      gracefulShutdown('uncaughtException');
    });

    process.on('unhandledRejection', (reason, promise) => {
      logger.error({ reason, promise }, 'Unhandled rejection');
      gracefulShutdown('unhandledRejection');
    });
  } catch (error) {
    logger.error({ error }, 'Failed to start server');
    process.exit(1);
  }
}

// Start the server
startServer();