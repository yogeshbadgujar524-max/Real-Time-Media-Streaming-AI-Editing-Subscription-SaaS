
import mongoose from "mongoose";

import Subscription from "../models/Subscription.model.js";
import User from "../models/User.model.js";
import ApiError from "../utils/ApiError.js";
import Plan from "../models/Plan.model.js";

const escapeRegex = (value = "") =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Keep subscription statuses up to date before admin queries.
export const expireAllOldSubscriptions = async () => {
  await Subscription.updateMany(
    {
      status: "active",
      endDate: { $lte: new Date() },
    },
    {
      $set: { status: "expired" },
    }
  );
};

// Dashboard statistics.
export const getAdminSubscriptionStats = async () => {
  await expireAllOldSubscriptions();

  const [total, statusCounts, activeRevenue] = await Promise.all([
    Subscription.countDocuments(),

    Subscription.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]),

    Subscription.aggregate([
      { $match: { status: "active" } },
      {
        $lookup: {
          from: "plans",
          localField: "plan",
          foreignField: "_id",
          as: "planDetails",
        },
      },
      { $unwind: "$planDetails" },
      {
        $group: {
          _id: null,
          total: { $sum: "$planDetails.price" },
        },
      },
    ]),
  ]);

  const stats = {
    total,
    pending: 0,
    active: 0,
    expired: 0,
    cancelled: 0,
    activePlanValue: activeRevenue[0]?.total || 0,
  };

  statusCounts.forEach(({ _id, count }) => {
    if (Object.hasOwn(stats, _id)) {
      stats[_id] = count;
    }
  });

  return stats;
};

// Admin subscription list.
export const getAdminSubscriptions = async ({
  page = 1,
  limit = 10,
  search = "",
  status = "",
}) => {
  await expireAllOldSubscriptions();

  const filter = {};

  if (status) {
    const allowedStatuses = [
      "pending",
      "active",
      "expired",
      "cancelled",
    ];

    if (!allowedStatuses.includes(status)) {
      throw new ApiError(400, "Invalid subscription status");
    }

    filter.status = status;
  }

  if (search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), "i");

    const matchingUsers = await User.find({
      $or: [
        { name: regex },
        { username: regex },
        { email: regex },
      ],
    }).select("_id");

    filter.user = {
      $in: matchingUsers.map((user) => user._id),
    };
  }

  const skip = (page - 1) * limit;

  const [subscriptions, total] = await Promise.all([
    Subscription.find(filter)
      .populate("user", "name username email avatar isBlocked")
      .populate("plan", "name price durationDays features")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Subscription.countDocuments(filter),
  ]);

  return {
    subscriptions,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPreviousPage: page > 1,
    },
  };
};

// Single subscription details.
export const getAdminSubscriptionById = async (subscriptionId) => {
  if (!mongoose.isValidObjectId(subscriptionId)) {
    throw new ApiError(400, "Invalid subscription ID");
  }

  await expireAllOldSubscriptions();

  const subscription = await Subscription.findById(subscriptionId)
    .populate("user", "name username email avatar isBlocked isVerified createdAt")
    .populate("plan", "name price durationDays description features isActive")
    .lean();

  if (!subscription) {
    throw new ApiError(404, "Subscription not found");
  }

  return subscription;
};


// Create subscription from admin panel.
export const createAdminSubscription = async ({
  userId,
  planId,
  status = "active",
  startDate,
  endDate,
  autoRenew = false,
}) => {
  if (!mongoose.isValidObjectId(userId)) {
    throw new ApiError(400, "Invalid user ID");
  }

  if (!mongoose.isValidObjectId(planId)) {
    throw new ApiError(400, "Invalid plan ID");
  }

  const allowedStatuses = [
    "pending",
    "active",
    "expired",
    "cancelled",
  ];

  if (!allowedStatuses.includes(status)) {
    throw new ApiError(400, "Invalid subscription status");
  }

  const [user, plan] = await Promise.all([
    User.findById(userId).select("_id"),
    Plan.findById(planId),
  ]);

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  if (!plan) {
    throw new ApiError(404, "Plan not found");
  }

  if (!plan.isActive) {
    throw new ApiError(400, "Selected plan is inactive");
  }

  const subscriptionStart = startDate
    ? new Date(startDate)
    : new Date();

  if (Number.isNaN(subscriptionStart.getTime())) {
    throw new ApiError(400, "Invalid subscription start date");
  }

  const subscriptionEnd = endDate
    ? new Date(endDate)
    : new Date(
        subscriptionStart.getTime() +
          Number(plan.durationDays) * 24 * 60 * 60 * 1000
      );

  if (
    Number.isNaN(subscriptionEnd.getTime()) ||
    subscriptionEnd <= subscriptionStart
  ) {
    throw new ApiError(400, "Invalid subscription end date");
  }

  if (status === "active") {
    const now = new Date();

    if (subscriptionStart > now || subscriptionEnd <= now) {
      throw new ApiError(
        400,
        "An active subscription must have a valid current date range"
      );
    }

    // Prevent overlapping active subscriptions for this user.
    await Subscription.updateMany(
      {
        user: userId,
        status: "active",
      },
      {
        $set: { status: "expired" },
      }
    );
  }

  return Subscription.create({
    user: userId,
    plan: planId,
    status,
    startDate: subscriptionStart,
    endDate: subscriptionEnd,
    autoRenew: Boolean(autoRenew),
  });
};


// Update subscription from admin panel.
export const updateAdminSubscription = async (
  subscriptionId,
  updates
) => {
  if (!mongoose.isValidObjectId(subscriptionId)) {
    throw new ApiError(400, "Invalid subscription ID");
  }

  const subscription = await Subscription.findById(subscriptionId);

  if (!subscription) {
    throw new ApiError(404, "Subscription not found");
  }

  const allowedStatuses = [
    "pending",
    "active",
    "expired",
    "cancelled",
  ];

  if (updates.status !== undefined) {
    if (!allowedStatuses.includes(updates.status)) {
      throw new ApiError(400, "Invalid subscription status");
    }

    subscription.status = updates.status;
  }

  if (updates.planId !== undefined) {
    if (!mongoose.isValidObjectId(updates.planId)) {
      throw new ApiError(400, "Invalid plan ID");
    }

    const plan = await Plan.findById(updates.planId);

    if (!plan) {
      throw new ApiError(404, "Plan not found");
    }

    if (!plan.isActive) {
      throw new ApiError(400, "Selected plan is inactive");
    }

    subscription.plan = plan._id;

    // Recalculate expiry when the plan changes and no custom
    // end date was supplied.
    if (updates.endDate === undefined) {
      const start = updates.startDate
        ? new Date(updates.startDate)
        : subscription.startDate || new Date();

      subscription.endDate = new Date(
        start.getTime() +
          Number(plan.durationDays) * 24 * 60 * 60 * 1000
      );
    }
  }

  if (updates.startDate !== undefined) {
    const date = new Date(updates.startDate);

    if (Number.isNaN(date.getTime())) {
      throw new ApiError(400, "Invalid subscription start date");
    }

    subscription.startDate = date;
  }

  if (updates.endDate !== undefined) {
    const date = new Date(updates.endDate);

    if (Number.isNaN(date.getTime())) {
      throw new ApiError(400, "Invalid subscription end date");
    }

    subscription.endDate = date;
  }

  if (updates.autoRenew !== undefined) {
    if (typeof updates.autoRenew !== "boolean") {
      throw new ApiError(400, "autoRenew must be a boolean");
    }

    subscription.autoRenew = updates.autoRenew;
  }

  if (
    subscription.startDate &&
    subscription.endDate &&
    subscription.endDate <= subscription.startDate
  ) {
    throw new ApiError(
      400,
      "End date must be after start date"
    );
  }

  if (subscription.status === "active") {
    const now = new Date();

    if (
      !subscription.startDate ||
      !subscription.endDate ||
      subscription.startDate > now ||
      subscription.endDate <= now
    ) {
      throw new ApiError(
        400,
        "An active subscription must have a valid current date range"
      );
    }

    // Only one active subscription should grant access at a time.
    await Subscription.updateMany(
      {
        user: subscription.user,
        _id: { $ne: subscription._id },
        status: "active",
      },
      {
        $set: { status: "expired" },
      }
    );
  }

  await subscription.save();

  return subscription;
};


// Delete subscription from admin panel.
export const deleteAdminSubscription = async (subscriptionId) => {
  if (!mongoose.isValidObjectId(subscriptionId)) {
    throw new ApiError(400, "Invalid subscription ID");
  }

  const subscription = await Subscription.findByIdAndDelete(
    subscriptionId
  );

  if (!subscription) {
    throw new ApiError(404, "Subscription not found");
  }

  return subscription;
};