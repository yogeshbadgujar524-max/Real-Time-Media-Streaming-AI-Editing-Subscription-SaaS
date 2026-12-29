
import express from "express";

import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import rateLimit from "express-rate-limit";

import { env } from "./config/env.js";

// Routes
import healthRoutes from "./routes/health.routes.js";
import authRoutes from "./routes/auth.routes.js";
import categoryRoutes from "./routes/category.routes.js";
import songRoutes from "./routes/song.routes.js";
import videoRoutes from "./routes/video.routes.js";
import mediaRoutes from "./routes/media.routes.js";
import favoriteRoutes from "./routes/favorite.routes.js";

import planRoutes from "./routes/plan.routes.js";
import subscriptionRoutes from "./routes/subscription.routes.js";
import paymentRoutes from "./routes/payment.routes.js";

import notificationRoutes from "./routes/notification.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import adminUserRoutes from "./routes/adminUser.routes.js";
import adminSubscriptionRoutes from "./routes/adminSubscription.routes.js";
import contactRoutes from "./routes/contact.routes.js";
import adminCategoryRoutes from "./routes/adminCategory.routes.js";
import adminPaymentRoutes from "./routes/adminPayment.routes.js";
import galleryRoutes from "./routes/gallery.routes.js";

// Error handling middleware
import { notFoundMiddleware } from "./middleware/notFound.middleware.js";
import { errorMiddleware } from "./middleware/error.middleware.js";

// Initialize models
import "./models/index.js";

// Create Express application
const app = express();

// Trust proxy in production
if (env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

// Security middleware
app.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: "cross-origin",
    },
  })
);

// CORS configuration
const allowedOrigins = [
  env.CLIENT_URL,
  "http://localhost:3000",
  ...env.CORS_ORIGINS.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header
      // such as Postman and server-to-server requests.
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(
        new Error(`CORS blocked for origin: ${origin}`)
      );
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// JSON parser
// Preserve raw body for Razorpay webhook signature verification.
app.use(
  express.json({
    verify: (req, res, buffer) => {
      req.rawBody = Buffer.from(buffer);
    },
  })
);

// URL-encoded parser
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

// Cookie parser
app.use(cookieParser());

// HTTP request logger
app.use(morgan("dev"));

// API rate limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
});

app.use("/api", apiLimiter);

// ------------------------------------
// PUBLIC API ROUTES
// ------------------------------------

app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);

app.use("/api/categories", categoryRoutes);
app.use("/api/songs", songRoutes);
app.use("/api/videos", videoRoutes);
app.use("/api/media", mediaRoutes);
app.use("/api/gallery", galleryRoutes);
app.use("/api/favorites", favoriteRoutes);
app.use("/api/contact", contactRoutes);

// ------------------------------------
// SUBSCRIPTION & PAYMENT ROUTES
// ------------------------------------

app.use("/api/plans", planRoutes);
app.use("/api/subscriptions", subscriptionRoutes);
app.use("/api/payments", paymentRoutes);

// ------------------------------------
// NOTIFICATION ROUTES
// ------------------------------------

app.use("/api/notifications", notificationRoutes);

// ------------------------------------
// ADMIN ROUTES
// ------------------------------------

app.use("/api/admin/dashboard", dashboardRoutes);
app.use("/api/admin/users", adminUserRoutes);
app.use("/api/admin/categories", adminCategoryRoutes);

app.use("/api/admin/subscriptions", adminSubscriptionRoutes);
app.use("/api/admin/payments", adminPaymentRoutes);

// ------------------------------------
// ERROR HANDLING
// ------------------------------------

// Unknown routes
app.use(notFoundMiddleware);

// Centralized error handling
app.use(errorMiddleware);

// Export Express application
export default app;
