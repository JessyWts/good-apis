import express, { Application, Request, Response, NextFunction } from "express";
import helmet from "helmet";
import cors from "cors";
import compression from "compression";
import swaggerUi from "swagger-ui-express";
import { v4 as uuidv4 } from "uuid";

import { rateLimiter } from "@infrastructure/http/middlewares/rateLimiter";
import { errorHandler } from "@infrastructure/http/middlewares/errorHandler";
import { swaggerConfig } from "@infrastructure/swagger/swaggerConfig";
import routes from "@presentation/routes/index";
import { logger } from "@shared/utils/logger";

/**
 * App Configuration
 * Sets up Express application with all middlewares
 */
export function createApp(): Application {
  const app = express();

  // Trust proxy (for running behind reverse proxy like Nginx)
  app.set("trust proxy", 1);

  // Security middleware - sets various HTTP headers
  app.use(helmet());

  // CORS configuration
  const corsOptions = {
    origin: process.env.CORS_ORIGIN || "*",
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  };
  app.use(cors(corsOptions));

  // Swagger API documentation
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerConfig));

  // Body parsing middleware
  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ extended: true, limit: "10mb" }));

  // Response compression
  app.use(compression());

  // Request ID middleware (for tracing)
  app.use((req: Request, _res: Response, next: NextFunction) => {
    (req as any).id = req.headers["x-request-id"] || uuidv4();
    next();
  });

  // Request logging middleware
  app.use((req: Request, _res: Response, next: NextFunction) => {
    logger.info(
      {
        requestId: (req as any).id,
        method: req.method,
        url: req.url,
        ip: req.ip,
      },
      "Incoming request"
    );
    next();
  });

  // Rate limiting
  app.use(rateLimiter);

  // Mount API routes
  app.use("/api", routes);

  // Root endpoint
  app.get("/", (_req: Request, res: Response) => {
    res.json({
      success: true,
      message: "Welcome to Good APIs - Node.js REST Clean Architecture Example",
      version: "1.0.0",
      documentation: "/api-docs",
    });
  });

  // Health check
  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  // 404 handler for undefined routes
  app.use((_req: Request, res: Response) => {
    res.status(404).json({
      success: false,
      error: "NOT_FOUND",
      message: "Route not found",
    });
  });

  // Global error handler (must be last)
  app.use(errorHandler);

  return app;
}
