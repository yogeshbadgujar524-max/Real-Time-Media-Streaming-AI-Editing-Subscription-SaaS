import mongoose from "mongoose";

import { env } from "./env.js";
import { initializeGridFS } from "./gridfs.js";

export const connectDB = async () => {
  try {
    console.log("Connecting to MongoDB Atlas...");

    await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
    });

    console.log("MongoDB Atlas connected successfully!");

    // Initialize GridFS after successful database connection
    initializeGridFS();

    console.log("GridFS initialized successfully!");

    return mongoose.connection;
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);

    throw error;
  }
};