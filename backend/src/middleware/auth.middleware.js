import jwt from "jsonwebtoken";

import User from "../models/User.model.js";
import { env } from "../config/env.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

const authMiddleware = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.[env.COOKIE_NAME];

  if (!token) {
    throw new ApiError(401, "Authentication required");
  }

  let decoded;

  try {
    decoded = jwt.verify(token, env.JWT_SECRET);
  } catch {
    throw new ApiError(401, "Invalid or expired token");
  }

  const user = await User.findById(decoded.sub).select(
    "name username email role avatar isBlocked"
  );

  if (!user || user.isBlocked) {
    throw new ApiError(401, "User not authorized");
  }

  req.user = user;

  next();
});

export default authMiddleware;