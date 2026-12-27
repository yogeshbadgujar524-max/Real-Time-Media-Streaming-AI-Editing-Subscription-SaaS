
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";

import {
  getCurrentSubscription,
  getSubscriptionHistory,
  cancelCurrentSubscription,
} from "../services/subscription.service.js";

// Get current subscription
export const getMySubscription = asyncHandler(
  async (req, res) => {
    const subscription = await getCurrentSubscription(
      req.user._id
    );

    res.status(200).json(
      new ApiResponse(
        200,
        "Current subscription fetched successfully",
        subscription
      )
    );
  }
);

// Get subscription history
export const getMySubscriptionHistory = asyncHandler(
  async (req, res) => {
    const history = await getSubscriptionHistory(
      req.user._id
    );

    res.status(200).json(
      new ApiResponse(
        200,
        "Subscription history fetched successfully",
        history
      )
    );
  }
);

// Cancel current subscription
export const cancelMySubscription = asyncHandler(
  async (req, res) => {
    const subscription = await cancelCurrentSubscription(
      req.user._id
    );

    res.status(200).json(
      new ApiResponse(
        200,
        "Subscription cancellation scheduled successfully. You can continue using premium features until your expiry date.",
        subscription
      )
    );
  }
);
