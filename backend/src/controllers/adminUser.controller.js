
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";

import {
  getAllUsers,
  getUserDetails,
  updateUserStatus,
} from "../services/adminUser.service.js";

// GET /api/admin/users
export const getAllUsersController = asyncHandler(async (req, res) => {
  const result = await getAllUsers({
    search: req.query.search || "",
    page: req.query.page || 1,
    limit: req.query.limit || 10,
  });

  return res.status(200).json(
    new ApiResponse(
      200,
      "Users fetched successfully",
      result
    )
  );
});

// GET /api/admin/users/:id
export const getUserDetailsController = asyncHandler(async (req, res) => {
  const user = await getUserDetails(req.params.id);

  return res.status(200).json(
    new ApiResponse(
      200,
      "User details fetched successfully",
      user
    )
  );
});

// PATCH /api/admin/users/:id/status
export const updateUserStatusController = asyncHandler(async (req, res) => {
  const { isBlocked } = req.body;

  const user = await updateUserStatus(
    req.params.id,
    isBlocked,
    req.user._id
  );

  return res.status(200).json(
    new ApiResponse(
      200,
      isBlocked
        ? "User blocked successfully"
        : "User unblocked successfully",
      user
    )
  );
});
