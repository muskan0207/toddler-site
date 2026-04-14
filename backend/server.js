import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import { clerkMiddleware, requireAuth } from "@clerk/express";

import webhookRoutes from "./routes/webhook.routes.js";
import searchRoutes from "./routes/search.routes.js";
import progressRoutes from "./routes/progress.routes.js";
import trophyRoutes from "./routes/trophy.routes.js";
import { sanitizeInput } from "./middleware/validation.js";

// Get current directory for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();

// Security middleware
app.use(helmet());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: { success: false, message: 'Too many requests, please try again later' }
});
app.use(limiter);

// CORS configuration
const corsOptions = {
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
  optionsSuccessStatus: 200
};
app.use(cors(corsOptions));

// 1. MOUNT CLERK MIDDLEWARE 
app.use(clerkMiddleware());

// 2. MOUNT WEBHOOKS BEFORE express.json()
// Webhooks need the raw and unparsed body to verify signatures.
app.use('/api/webhooks', webhookRoutes);

// 3. BODY PARSING MIDDLEWARE
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Input sanitization
app.use(sanitizeInput);

// MongoDB Connection
const mongoURI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/funbrainDB";

mongoose.connect(mongoURI)
.then(() => {
  console.log("MongoDB connected successfully!");
})
.catch((err) => {
  console.error("MongoDB connection error:", err);
  process.exit(1);
});

// Routes
app.get('/', (req, res) => {
  res.json({ 
    message: 'Funbrain API Server is running!',
    status: 'success'
  });
});

// Search routes (Public as requested)
app.use('/api', searchRoutes);

// Protected routes (require valid Clerk session)
app.use('/api/progress', progressRoutes);
app.use('/api/trophies', trophyRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err.stack);
  const message = process.env.NODE_ENV === 'production' ? 'Something went wrong!' : err.message;
  res.status(err.status || 500).json({ success: false, message });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});