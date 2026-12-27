import mongoose from "mongoose";

import { isGridFSReady } from "../config/gridfs.js";
import ApiResponse from "../utils/ApiResponse.js";

export const getHealth = (req, res) => {
  const databaseConnected =
    mongoose.connection.readyState === 1;

  const gridFSConnected = isGridFSReady();

  const isHealthy =
    databaseConnected && gridFSConnected;

  const response = new ApiResponse(
    isHealthy ? 200 : 503,
    isHealthy
      ? "Rhythm & Frames API is healthy"
      : "Application services are not ready",
    {
      server: "running",
      database: databaseConnected ? "connected" : "disconnected",
      gridfs: gridFSConnected ? "ready" : "not ready",
      timestamp: new Date().toISOString(),
    }
  );

  return res.status(response.statusCode).json(response);
};