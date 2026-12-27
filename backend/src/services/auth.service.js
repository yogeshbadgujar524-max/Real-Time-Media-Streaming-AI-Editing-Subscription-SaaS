import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import User from "../models/User.model.js";
import { env } from "../config/env.js";
import ApiError from "../utils/ApiError.js";

const generateToken = (user) => {
  return jwt.sign(
    {
      sub: user._id.toString(),
    },
    env.JWT_SECRET,
    {
      expiresIn: env.JWT_EXPIRES_IN,
    }
  );
};

export const registerUser = async (data) => {
  const { name, username, email, password } = data;

  const existingUser = await User.findOne({
    $or: [{ email }, { username: username.toLowerCase() }],
  });

  if (existingUser) {
    throw new ApiError(409, "Email or username already exists");
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await User.create({
    name,
    username: username.toLowerCase(),
    email,
    password: hashedPassword,
  });

  const token = generateToken(user);

  return {
    user: {
      id: user._id,
      name: user.name,
      username: user.username,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
    },
    token,
  };
};

export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    throw new ApiError(401, "Invalid email or password");
  }

  const isPasswordValid = await bcrypt.compare(
    password,
    user.password
  );

  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid email or password");
  }

  if (user.isBlocked) {
    throw new ApiError(403, "Your account has been blocked");
  }

  const token = generateToken(user);

  return {
    user: {
      id: user._id,
      name: user.name,
      username: user.username,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
    },
    token,
  };
};

export const getCurrentUser = async (userId) => {
  const user = await User.findById(userId).select(
    "name username email role avatar bio isVerified createdAt"
  );

  if (!user || user.isBlocked) {
    throw new ApiError(401, "User account is unavailable");
  }

  return user;
};



export const updateUserProfile = async (userId, data) => {
  const user = await User.findById(userId);

  if (!user || user.isBlocked) {
    throw new ApiError(404, "User not found");
  }

  const updates = {};

  if (data.name !== undefined) {
    updates.name = data.name;
  }

  if (data.username !== undefined) {
    updates.username = data.username.toLowerCase();
  }

  if (data.bio !== undefined) {
    updates.bio = data.bio;
  }


  if (updates.username && updates.username !== user.username) {
    const existingUser = await User.findOne({
      username: updates.username,
      _id: { $ne: userId },
    });

    if (existingUser) {
      throw new ApiError(409, "Username is already taken");
    }
  }

  Object.assign(user, updates);

  try {
    await user.save();
  } catch (error) {
    if (error.code === 11000) {
      throw new ApiError(409, "Username is already taken");
    }

    throw error;
  }

  return {
    id: user._id,
    name: user.name,
    username: user.username,
    email: user.email,
    role: user.role,
    avatar: user.avatar,
    bio: user.bio,
    isVerified: user.isVerified,
    createdAt: user.createdAt,
  };
};

export const changeUserPassword = async (
  userId,
  currentPassword,
  newPassword
) => {
  const user = await User.findById(userId).select("+password");

  if (!user || user.isBlocked) {
    throw new ApiError(404, "User not found");
  }

  const isValid = await bcrypt.compare(
    currentPassword,
    user.password
  );

  if (!isValid) {
    throw new ApiError(400, "Current password is incorrect");
  }

  const isSamePassword = await bcrypt.compare(
    newPassword,
    user.password
  );

  if (isSamePassword) {
    throw new ApiError(
      400,
      "New password must be different from current password"
    );
  }

  user.password = await bcrypt.hash(newPassword, 12);
  await user.save();

  return true;
};

