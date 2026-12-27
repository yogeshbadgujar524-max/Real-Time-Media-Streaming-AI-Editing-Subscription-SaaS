
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";

import {
  getAdminSubscriptionStats,
  getAdminSubscriptions,
  getAdminSubscriptionById,
  createAdminSubscription,
  updateAdminSubscription,
  deleteAdminSubscription,
} from "../services/adminSubscription.service.js";

export const getSubscriptionStats = asyncHandler(
  async (req, res) => {
    const stats = await getAdminSubscriptionStats();

    res.status(200).json(
      new ApiResponse(
        200,
        "Subscription statistics fetched successfully",
        stats
      )
    );
  }
);

export const getAllSubscriptions = asyncHandler(
  async (req, res) => {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(
      50,
      Math.max(1, Number(req.query.limit) || 10)
    );

    const result = await getAdminSubscriptions({
      page,
      limit,
      search: String(req.query.search || ""),
      status: String(req.query.status || ""),
    });

    res.status(200).json(
      new ApiResponse(
        200,
        "Subscriptions fetched successfully",
        result
      )
    );
  }
);

export const getSubscriptionDetails = asyncHandler(
  async (req, res) => {
    const subscription = await getAdminSubscriptionById(
      req.params.id
    );

    res.status(200).json(
      new ApiResponse(
        200,
        "Subscription details fetched successfully",
        subscription
      )
    );
  }
);


// Admin Sbscription CRUD Operations
export const createSubscription = asyncHandler(
  async (req, res) => {
    const subscription = await createAdminSubscription(req.body);

    res.status(201).json(
      new ApiResponse(
        201,
        "Subscription created successfully",
        subscription
      )
    );
  }
);

export const updateSubscription = asyncHandler(
  async (req, res) => {
    const subscription = await updateAdminSubscription(
      req.params.id,
      req.body
    );

    res.status(200).json(
      new ApiResponse(
        200,
        "Subscription updated successfully",
        subscription
      )
    );
  }
);

export const deleteSubscription = asyncHandler(
  async (req, res) => {
    await deleteAdminSubscription(req.params.id);

    res.status(200).json(
      new ApiResponse(
        200,
        "Subscription deleted successfully",
        null
      )
    );
  }
);