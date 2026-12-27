
import mongoose from "mongoose";
import User from "../models/User.model.js";
import ApiError from "../utils/ApiError.js";

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// GET ALL USERS
export const getAllUsers = async ({
  search = "",
  page = 1,
  limit = 10,
}) => {
  const currentPage = Math.max(1, Number(page) || 1);
  const pageLimit = Math.min(50, Math.max(1, Number(limit) || 10));

  const filter = {
    role: "user",
  };

  if (search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), "i");

    filter.$or = [
      { name: regex },
      { username: regex },
      { email: regex },
    ];
  }

  const [users, totalUsers] = await Promise.all([
    User.find(filter)
      .select("-password")
      .sort({ createdAt: -1 })
      .skip((currentPage - 1) * pageLimit)
      .limit(pageLimit)
      .lean(),

    User.countDocuments(filter),
  ]);

  return {
    users,
    pagination: {
      totalUsers,
      currentPage,
      totalPages: Math.ceil(totalUsers / pageLimit),
      limit: pageLimit,
    },
  };
};

// GET SINGLE USER
export const getUserDetails = async (userId) => {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new ApiError(400, "Invalid user ID");
  }

  const user = await User.findOne({
    _id: userId,
    role: "user",
  })
    .select("-password")
    .lean();

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  return user;
};

// BLOCK / UNBLOCK USER
export const updateUserStatus = async (
  userId,
  isBlocked,
  adminId
) => {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new ApiError(400, "Invalid user ID");
  }

  if (typeof isBlocked !== "boolean") {
    throw new ApiError(400, "isBlocked must be true or false");
  }

  if (String(userId) === String(adminId)) {
    throw new ApiError(400, "You cannot block your own account");
  }

  const user = await User.findOneAndUpdate(
    {
      _id: userId,
      role: "user",
    },
    {
      $set: { isBlocked },
    },
    {
      new: true,
      runValidators: true,
    }
  )
    .select("-password")
    .lean();

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  return user;
};
