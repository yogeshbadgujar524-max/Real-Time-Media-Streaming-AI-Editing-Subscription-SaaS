
import Subscription from "../models/Subscription.model.js";
import ApiError from "../utils/ApiError.js";

// Get current active subscription
export const getCurrentSubscription = async (userId) => {
  const now = new Date();

  await expireOldSubscriptions(userId);

  const subscription = await Subscription.findOne({
    user: userId,
    status: "active",
    startDate: { $lte: now },
    endDate: { $gt: now },
  })
    .populate("plan", "name price durationDays features")
    .sort({ endDate: -1 });

  return subscription;
};

// Get subscription history
export const getSubscriptionHistory = async (userId) => {
  return Subscription.find({ user: userId })
    .populate("plan", "name price durationDays")
    .sort({ createdAt: -1 });
};

// Require active subscription
export const requireActiveSubscription = async (userId) => {
  const subscription = await getCurrentSubscription(userId);

  if (!subscription) {
    throw new ApiError(
      403,
      "An active premium subscription is required"
    );
  }

  return subscription;
};

// Cancel subscription at the end of its current period
export const cancelCurrentSubscription = async (userId) => {
  const now = new Date();

  const subscription = await Subscription.findOne({
    user: userId,
    status: "active",
    startDate: { $lte: now },
    endDate: { $gt: now },
  }).sort({ endDate: -1 });

  if (!subscription) {
    throw new ApiError(
      404,
      "No active subscription found"
    );
  }

  if (subscription.cancelAtPeriodEnd) {
    throw new ApiError(
      400,
      "Your subscription is already scheduled for cancellation"
    );
  }

  subscription.cancelAtPeriodEnd = true;
  subscription.cancelledAt = now;
  subscription.autoRenew = false;

  await subscription.save();

  await subscription.populate(
    "plan",
    "name price durationDays features"
  );

  return subscription;
};

// Expire subscriptions for a particular user
export const expireOldSubscriptions = async (userId) => {
  await Subscription.updateMany(
    {
      user: userId,
      status: "active",
      endDate: { $lte: new Date() },
    },
    {
      $set: { status: "expired" },
    }
  );
};

// Scheduled expiry job
export const expireExpiredSubscriptions = async () => {
  const now = new Date();

  const result = await Subscription.updateMany(
    {
      status: "active",
      endDate: { $lte: now },
    },
    {
      $set: {
        status: "expired",
      },
    }
  );

  return {
    expiredCount: result.modifiedCount,
  };
};
