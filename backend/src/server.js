
import http from "node:http";
import dns from "node:dns";

import app from "./app.js";

import { env } from "./config/env.js";
import { connectDB } from "./config/db.js";

import { initializeSocket } from "./sockets/notification.socket.js";

import startSubscriptionExpiryJob from "./jobs/subscriptionExpiry.job.js";

// Use public DNS servers for MongoDB SRV resolution
dns.setServers(["8.8.8.8", "1.1.1.1"]);

// Create HTTP server
const httpServer = http.createServer(app);

// Initialize Socket.io
initializeSocket(httpServer);

// Store scheduled job reference for graceful shutdown
let subscriptionExpiryTask = null;

// Start application
const startServer = async () => {
  try {
    // Connect MongoDB and initialize GridFS
    await connectDB();

    // Start subscription expiry scheduler after DB connection
    subscriptionExpiryTask = startSubscriptionExpiryJob();

    // Start HTTP server
    httpServer.listen(env.PORT, () => {
      console.log("--------------------------------");
      console.log("RHYTHM & FRAMES BACKEND STARTED");
      console.log(`Server: http://localhost:${env.PORT}`);
      console.log(`Environment: ${env.NODE_ENV}`);
      console.log("MongoDB: Connected");
      console.log("Socket.io: Initialized");
      console.log("Subscription expiry job: Started");
      console.log("--------------------------------");
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

// Graceful shutdown
const shutdown = async (signal) => {
  console.log(`${signal} received. Shutting down...`);

  // Stop scheduled subscription expiry job
  if (subscriptionExpiryTask) {
    subscriptionExpiryTask.stop();
    console.log("Subscription expiry job stopped.");
  }

  // Close HTTP server
  httpServer.close(async () => {
    try {
      const mongoose = await import("mongoose");

      await mongoose.default.disconnect();

      console.log("MongoDB disconnected.");
      console.log("Server shutdown completed.");

      process.exit(0);
    } catch (error) {
      console.error("Shutdown error:", error.message);
      process.exit(1);
    }
  });
};

// Handle shutdown signals
process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

// Start backend
startServer();
