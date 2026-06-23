import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import morgan from "morgan";
import compression from "compression";
import mongoSanitize from "express-mongo-sanitize";
import { clerkMiddleware } from "@clerk/express";

import connectDB from "./config/db.js";
import logger from "./utils/logger.js";
import AppError from "./utils/AppError.js";

import webhookRoutes from "./routes/webhook.routes.js";
import searchRoutes from "./routes/search.routes.js";
import progressRoutes from "./routes/progress.routes.js";
import trophyRoutes from "./routes/trophy.routes.js";
import userRoutes from "./routes/user.routes.js";
import syncUser from "./middleware/syncUser.js";


// Get current directory for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.join(__dirname, '.env') });

// Validate required environment variables
const requiredEnvVars = ['MONGODB_URI', 'CLERK_SECRET_KEY', 'CLERK_WEBHOOK_SECRET'];
requiredEnvVars.forEach((varName) => {
  if (!process.env[varName]) {
    if (process.env.NODE_ENV === 'production') {
      logger.error(`CRITICAL: Environment variable ${varName} is missing!`);
      process.exit(1);
    } else {
      logger.warn(`Notice: Environment variable ${varName} is missing. Webhooks may not work locally.`);
    }
  }
});

const app = express();

// Trust proxy for production (Heroku, Render, Vercel, etc.)
if (process.env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}

// 1. GLOBAL MIDDLEWARES
app.use(helmet()); // Security headers
app.use(compression()); // Compress responses
app.use(morgan('dev')); // Request logging

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: { success: false, message: 'Too many requests, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter); // Apply rate limit only to API routes

// CORS configuration
const corsOptions = {
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
  optionsSuccessStatus: 200
};
app.use(cors(corsOptions));

// 2. MOUNT WEBHOOKS BEFORE express.json()
// Webhooks need the raw and unparsed body to verify signatures.
app.use('/api/webhooks', webhookRoutes);

// 3. BODY PARSING & SANITIZATION
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(mongoSanitize()); // Prevent NoSQL injection

// Clerk Auth Middleware
app.use(clerkMiddleware());
app.use(syncUser);

// 4. ROUTES
app.get('/', (req, res) => {
  res.json({ 
    message: 'Funbrain API Server is running!',
    status: 'success',
    environment: process.env.NODE_ENV || 'development'
  });
});

app.use('/api', searchRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/trophies', trophyRoutes);
app.use('/api/user', userRoutes);

// 5. ERROR HANDLING
// 404 handler
app.all('*', (req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

// Global error handler
app.use((err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  if (process.env.NODE_ENV === 'development') {
    logger.error(`Error 💥: ${err.message}`, { stack: err.stack });
    res.status(err.statusCode).json({
      success: false,
      status: err.status,
      error: err,
      message: err.message,
      stack: err.stack
    });
  } else {
    // Production: Don't leak error details
    if (err.isOperational) {
      res.status(err.statusCode).json({
        success: false,
        status: err.status,
        message: err.message
      });
    } else {
      logger.error('ERROR 💥', err);
      res.status(500).json({
        success: false,
        status: 'error',
        message: 'Something went very wrong!'
      });
    }
  }
});

// 6. DB CONNECTION & SERVER START
connectDB().then(() => {
  const PORT = process.env.PORT || 5000;
  const server = app.listen(PORT, () => {
    logger.info(`Server is running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  });

  // Handle Graceful Shutdown
  const gracefulShutdown = () => {
    logger.info('SIGTERM/SIGINT received. Shutting down gracefully...');
    server.close(() => {
      logger.info('Process terminated.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', gracefulShutdown);
  process.on('SIGINT', gracefulShutdown);
});

// Handle unhandled rejections
process.on('unhandledRejection', (err) => {
  logger.error('UNHANDLED REJECTION! 💥 Shutting down...');
  logger.error(err.name, err.message);
  process.exit(1);
});