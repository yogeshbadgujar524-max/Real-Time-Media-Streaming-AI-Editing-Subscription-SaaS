import { Server } from "socket.io";
import jwt from "jsonwebtoken";

import User from "../models/User.model.js";
import { env } from "../config/env.js";


let io;

export const initializeSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: env.CLIENT_URL,
      credentials: true,
      methods: ["GET", "POST"],
    },
  });

  io.use(async (socket, next) => {
    try {
      const cookieHeader =
        socket.handshake.headers.cookie || "";

      const token = cookieHeader
        .split(";")
        .map((item) => item.trim())
        .find((item) => item.startsWith(`${env.COOKIE_NAME}=`))
        ?.slice(env.COOKIE_NAME.length + 1);

      if (!token) {
        return next(new Error("Authentication required"));
      }

      const decoded = jwt.verify(token, env.JWT_SECRET);

      const user = await User.findById(decoded.sub).select(
        "_id role isBlocked"
      );

      if (!user || user.isBlocked) {
        return next(new Error("Unauthorized"));
      }

      socket.user = user;

      next();
    } catch (error) {
      next(new Error("Invalid socket authentication"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.user._id.toString();

    socket.join(`user:${userId}`);

    console.log(
      `User connected to notifications: ${userId}`
    );

    socket.on("disconnect", () => {
      console.log(`User disconnected: ${userId}`);
    });
  });

  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error("Socket.io has not been initialized");
  }

  return io;
};