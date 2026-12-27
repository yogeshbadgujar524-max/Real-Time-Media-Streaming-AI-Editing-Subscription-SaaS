import {
  registerUser,
  loginUser,
  getCurrentUser,
  updateUserProfile,
  changeUserPassword,
} from "../services/auth.service.js";

import {
  registerSchema,
  loginSchema,
} from "../validators/auth.validator.js";

import {
  updateProfileSchema,
  changePasswordSchema,
} from "../validators/profile.validator.js"

import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import { env } from "../config/env.js";

const cookieOptions = {
  httpOnly: true,
  secure: env.COOKIE_SECURE,
  sameSite: env.COOKIE_SAME_SITE,
  path: "/",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

const setAuthCookie = (res, token) => {
  res.cookie(env.COOKIE_NAME, token, cookieOptions);
};

export const register = asyncHandler(async (req, res) => {
  const data = registerSchema.parse(req.body);

  const result = await registerUser(data);

  setAuthCookie(res, result.token);

  res.status(201).json(
    new ApiResponse(201, "Registration successful", {
      user: result.user,
    })
  );
});

export const login = asyncHandler(async (req, res) => {
  const data = loginSchema.parse(req.body);

  const result = await loginUser(data);

  setAuthCookie(res, result.token);

  res.status(200).json(
    new ApiResponse(200, "Login successful", {
      user: result.user,
    })
  );
});

export const logout = asyncHandler(async (req, res) => {
  res.clearCookie(env.COOKIE_NAME, {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: env.COOKIE_SAME_SITE,
    path: "/",
  });

  res.status(200).json(
    new ApiResponse(200, "Logout successful", null)
  );
});

export const me = asyncHandler(async (req, res) => {
  const user = await getCurrentUser(req.user._id);

  res.status(200).json(
    new ApiResponse(200, "User fetched successfully", {
      user,
    })
  );
});



export const updateProfile = asyncHandler(async (req, res) => {
  const data = updateProfileSchema.parse(req.body);

  const user = await updateUserProfile(req.user._id, data);

  res.status(200).json(
    new ApiResponse(200, "Profile updated successfully", {
      user,
    })
  );
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } =
    changePasswordSchema.parse(req.body);

  await changeUserPassword(
    req.user._id,
    currentPassword,
    newPassword
  );

  res.status(200).json(
    new ApiResponse(200, "Password changed successfully", null)
  );
});
