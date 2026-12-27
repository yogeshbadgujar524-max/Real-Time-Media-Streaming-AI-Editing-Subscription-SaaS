
import mongoose from "mongoose";

import Payment from "../models/Payment.model.js";
import User from "../models/User.model.js";
import ApiError from "../utils/ApiError.js";

const escapeRegex = (value = "") =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const allowedStatuses = [
  "created",
  "success",
  "failed",
  "refunded",
];

export const getAdminPaymentStats = async () => {
  const [total, statusCounts, successfulAmount] =
    await Promise.all([
      Payment.countDocuments(),

      Payment.aggregate([
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]),

      Payment.aggregate([
        {
          $match: { status: "success" },
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$amount" },
          },
        },
      ]),
    ]);

  const stats = {
    total,
    created: 0,
    success: 0,
    failed: 0,
    refunded: 0,
    successfulAmount: successfulAmount[0]?.total || 0,
  };

  statusCounts.forEach(({ _id, count }) => {
    if (Object.hasOwn(stats, _id)) {
      stats[_id] = count;
    }
  });

  return stats;
};

export const getAdminPayments = async ({
  page = 1,
  limit = 10,
  search = "",
  status = "",
}) => {
  const filter = {};

  if (status) {
    if (!allowedStatuses.includes(status)) {
      throw new ApiError(400, "Invalid payment status");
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

    const searchConditions = [
      { orderId: regex },
      { providerPaymentId: regex },
      {
        user: {
          $in: matchingUsers.map((user) => user._id),
        },
      },
    ];

    filter.$or = searchConditions;
  }

  const skip = (page - 1) * limit;

  const [payments, total] = await Promise.all([
    Payment.find(filter)
      .populate("user", "name username email avatar")
      .populate("plan", "name price durationDays")
      .populate("subscription", "status startDate endDate")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Payment.countDocuments(filter),
  ]);

  return {
    payments,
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

export const getAdminPaymentById = async (paymentId) => {
  if (!mongoose.isValidObjectId(paymentId)) {
    throw new ApiError(400, "Invalid payment ID");
  }

  const payment = await Payment.findById(paymentId)
    .populate(
      "user",
      "name username email avatar isBlocked isVerified createdAt"
    )
    .populate(
      "plan",
      "name price durationDays description features"
    )
    .populate(
      "subscription",
      "status startDate endDate autoRenew"
    )
    .lean();

  if (!payment) {
    throw new ApiError(404, "Payment not found");
  }

  return payment;
};
