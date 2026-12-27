
import mongoose from "mongoose";

import Plan from "../models/Plan.model.js";
import Payment from "../models/Payment.model.js";
import Subscription from "../models/Subscription.model.js";
import razorpay from "../config/razorpay.js";

import ApiError from "../utils/ApiError.js";
import { env } from "../config/env.js";
import crypto from "node:crypto";

import { createNotification } from "./notification.service.js";
import User from "../models/User.model.js";


const createSubscriptionForPayment = async ({
  userId,
  plan,
  session,
}) => {
  // Serialize subscription activation for this user.
  // Concurrent transactions for the same user will conflict
  // and MongoDB can retry the transaction.
  const lockResult = await User.updateOne(
    { _id: userId },
    {
      $inc: { subscriptionVersion: 1 },
    },
    { session }
  );

  if (lockResult.matchedCount !== 1) {
    throw new ApiError(404, "User not found");
  }

  const now = new Date();

  // Find the latest active subscription, including future
  // subscriptions that have already been purchased.
  const latestSubscription = await Subscription.findOne({
    user: userId,
    status: "active",
    endDate: { $gt: now },
  })
    .sort({ endDate: -1 })
    .session(session);

  const startDate =
    latestSubscription && latestSubscription.endDate > now
      ? new Date(latestSubscription.endDate)
      : now;

  const endDate = new Date(
    startDate.getTime() +
    plan.durationDays * 24 * 60 * 60 * 1000
  );

  const [subscription] = await Subscription.create(
    [
      {
        user: userId,
        plan: plan._id,
        status: "active",
        startDate,
        endDate,
        autoRenew: false,
      },
    ],
    { session }
  );

  return subscription;
};

export const createMockOrder = async (userId, planId) => {
  if (env.NODE_ENV !== "development") {
    throw new ApiError(403, "Mock payments are disabled");
  }

  const plan = await Plan.findOne({
    _id: planId,
    isActive: true,
  });

  if (!plan) {
    throw new ApiError(404, "Active plan not found");
  }

  const orderId = `RF_${new mongoose.Types.ObjectId()}`;

  const payment = await Payment.create({
    user: userId,
    plan: plan._id,
    orderId,
    amount: plan.price,
    currency: "INR",
    status: "created",
    provider: "mock",
  });

  return {
    orderId: payment.orderId,
    paymentId: payment._id,
    amount: payment.amount,
    currency: payment.currency,
    plan: {
      id: plan._id,
      name: plan.name,
      durationDays: plan.durationDays,
    },
  };
};

export const confirmMockPayment = async (userId, paymentId) => {
  if (env.NODE_ENV !== "development") {
    throw new ApiError(403, "Mock payments are disabled");
  }

  const session = await mongoose.startSession();

  let result;
  let newlyConfirmed = false;

  try {
    await session.withTransaction(async () => {
      const payment = await Payment.findOne({
        _id: paymentId,
        user: userId,
        provider: "mock",
      }).session(session);

      if (!payment) {
        throw new ApiError(404, "Payment order not found");
      }

      // Idempotency: don't activate a subscription twice.
      if (payment.status === "success") {
        const existingSubscription = await Subscription.findOne({
          _id: payment.subscription,
          user: userId,
        })
          .populate("plan", "name price durationDays")
          .session(session);

        result = {
          payment,
          subscription: existingSubscription,
        };

        return;
      }

      if (payment.status !== "created") {
        throw new ApiError(400, "This payment cannot be confirmed");
      }

      const selectedPlan = await Plan.findOne({
        _id: payment.plan,
        isActive: true,
      }).session(session);

      if (!selectedPlan) {
        throw new ApiError(
          400,
          "Selected plan is no longer available"
        );
      }

      const subscription = await createSubscriptionForPayment({
        userId,
        plan: selectedPlan,
        session,
      });

      const now = new Date();

      payment.status = "success";
      payment.subscription = subscription._id;
      payment.verifiedAt = now;

      await payment.save({ session });

      newlyConfirmed = true;

      result = {
        payment,
        subscription,
      };
    });

    // Notify only after a newly confirmed payment.
    if (newlyConfirmed) {
      await createNotification({
        userId,
        title: "Premium activated!",
        message: "Your premium subscription is now active.",
        type: "subscription",
        link: "/profile",
      });
    }

    return result;
  } finally {
    await session.endSession();
  }
};

// Razorpay Integration
export const createRazorpayOrder = async (userId, planId) => {
  const plan = await Plan.findOne({
    _id: planId,
    isActive: true,
  });

  if (!plan) {
    throw new ApiError(404, "Active plan not found");
  }

  // Convert rupees into paise.
  const amountInPaise = Math.round(plan.price * 100);

  if (!Number.isSafeInteger(amountInPaise) || amountInPaise <= 0) {
    throw new ApiError(400, "Invalid plan amount");
  }

  const receipt = `rf_${new mongoose.Types.ObjectId()}`;

  let razorpayOrder;

  try {
    razorpayOrder = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt,
      notes: {
        userId: userId.toString(),
        planId: plan._id.toString(),
      },
    });
  } catch (error) {
    console.error("Razorpay order creation failed:", error);

    throw new ApiError(
      502,
      "Unable to create Razorpay payment order"
    );
  }

  // Save the Razorpay order in our database.
  const payment = await Payment.create({
    user: userId,
    plan: plan._id,
    orderId: razorpayOrder.id,
    amount: plan.price,
    currency: "INR",
    status: "created",
    provider: "razorpay",
  });

  return {
    paymentId: payment._id,
    keyId: env.RAZORPAY_KEY_ID,
    orderId: razorpayOrder.id,
    amount: razorpayOrder.amount,
    currency: razorpayOrder.currency,
    plan: {
      id: plan._id,
      name: plan.name,
      price: plan.price,
      durationDays: plan.durationDays,
    },
  };
};

export const verifyRazorpayPayment = async (
  userId,
  {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
  }
) => {
  // 1. Validate the Razorpay signature.
  const generatedSignature = crypto
    .createHmac("sha256", env.RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");

  const received = Buffer.from(razorpay_signature, "hex");
  const expected = Buffer.from(generatedSignature, "hex");

  if (
    received.length !== expected.length ||
    !crypto.timingSafeEqual(received, expected)
  ) {
    throw new ApiError(400, "Invalid payment signature");
  }

  // 2. Find the order belonging to this logged-in user.
  const paymentRecord = await Payment.findOne({
    orderId: razorpay_order_id,
    user: userId,
    provider: "razorpay",
  });

  if (!paymentRecord) {
    throw new ApiError(404, "Payment order not found");
  }

  // 3. Fetch the actual payment from Razorpay.
  let razorpayPayment;

  try {
    razorpayPayment = await razorpay.payments.fetch(
      razorpay_payment_id
    );
  } catch (error) {
    console.error("Razorpay payment fetch failed:", error);

    throw new ApiError(
      502,
      "Unable to verify payment with Razorpay"
    );
  }

  // 4. Confirm that the payment belongs to our order.
  if (razorpayPayment.order_id !== razorpay_order_id) {
    throw new ApiError(400, "Payment does not match this order");
  }

  // 5. Confirm the actual amount and currency.
  const expectedAmount = Math.round(paymentRecord.amount * 100);

  if (
    razorpayPayment.amount !== expectedAmount ||
    razorpayPayment.currency !== paymentRecord.currency
  ) {
    throw new ApiError(400, "Payment amount or currency mismatch");
  }

  // We activate subscriptions only for captured payments.
  if (razorpayPayment.status !== "captured") {
    throw new ApiError(
      400,
      "Payment is not captured yet. Please try again shortly."
    );
  }

  // 6. Activate subscription and update payment atomically.
  const session = await mongoose.startSession();

  let result;
  let newlyConfirmed = false;

  try {
    await session.withTransaction(async () => {
      const payment = await Payment.findOne({
        orderId: razorpay_order_id,
        user: userId,
        provider: "razorpay",
      }).session(session);

      if (!payment) {
        throw new ApiError(404, "Payment order not found");
      }

      // Idempotency: never create a second subscription
      // for an already-confirmed payment.
      if (payment.status === "success") {
        if (
          payment.providerPaymentId &&
          payment.providerPaymentId !== razorpay_payment_id
        ) {
          throw new ApiError(
            409,
            "This order was already confirmed with another payment"
          );
        }

        const existingSubscription = await Subscription.findOne({
          _id: payment.subscription,
          user: userId,
        })
          .populate("plan", "name price durationDays features")
          .session(session);

        result = {
          payment,
          subscription: existingSubscription,
        };

        return;
      }

      if (payment.status !== "created") {
        throw new ApiError(
          400,
          "This payment cannot be confirmed"
        );
      }

      const selectedPlan = await Plan.findById(
        payment.plan
      ).session(session);

      if (!selectedPlan) {
        throw new ApiError(404, "Selected plan not found");
      }

      const subscription = await createSubscriptionForPayment({
        userId,
        plan: selectedPlan,
        session,
      });

      const now = new Date();

      payment.status = "success";
      payment.providerPaymentId = razorpay_payment_id;
      payment.subscription = subscription._id;
      payment.verifiedAt = now;

      await payment.save({ session });

      newlyConfirmed = true;

      result = {
        payment,
        subscription,
      };
    });

    // Notify only after a newly confirmed payment.
    if (newlyConfirmed) {
      await createNotification({
        userId,
        title: "Premium activated!",
        message: "Your premium subscription is now active.",
        type: "subscription",
        link: "/profile",
      });
    }

    return result;
  } finally {
    await session.endSession();
  }
};


export const processRazorpayWebhook = async ({
  event,
  eventId,
  payload,
}) => {
  if (
    typeof eventId !== "string" ||
    !eventId.trim()
  ) {
    throw new ApiError(400, "Invalid webhook event ID");
  }

  if (event !== "payment.captured") {
    return {
      ignored: true,
      message: `Event ${event} is not handled`,
    };
  }

  // Keep the rest of your existing implementation.

  const razorpayPayment = payload?.payment?.entity;

  if (
    !razorpayPayment?.id ||
    !razorpayPayment?.order_id
  ) {
    throw new ApiError(
      400,
      "Invalid Razorpay webhook payment payload"
    );
  }

  const session = await mongoose.startSession();

  let result;
  let newlyConfirmed = false;

  try {
    await session.withTransaction(async () => {
      const payment = await Payment.findOne({
        orderId: razorpayPayment.order_id,
        provider: "razorpay",
      }).session(session);

      if (!payment) {
        throw new ApiError(
          404,
          "Matching payment order not found"
        );
      }

      // Duplicate event protection.
      if (payment.webhookEventIds.includes(eventId)) {
        result = {
          duplicate: true,
          message: "Webhook event already processed",
        };

        return;
      }

      const expectedAmount = Math.round(payment.amount * 100);

      if (
        razorpayPayment.amount !== expectedAmount ||
        razorpayPayment.currency !== payment.currency ||
        razorpayPayment.status !== "captured"
      ) {
        throw new ApiError(
          400,
          "Webhook payment amount, currency or status mismatch"
        );
      }

      // Already activated through frontend verification.
      // Record the webhook event without creating another subscription.
      if (payment.status === "success") {
        if (
          payment.providerPaymentId &&
          payment.providerPaymentId !== razorpayPayment.id
        ) {
          throw new ApiError(
            409,
            "Payment order already has a different payment ID"
          );
        }

        payment.webhookEventIds.push(eventId);

        await payment.save({ session });

        result = {
          duplicate: false,
          alreadyActivated: true,
        };

        return;
      }

      if (payment.status !== "created") {
        throw new ApiError(
          400,
          "Payment cannot be activated"
        );
      }

      const selectedPlan = await Plan.findById(
        payment.plan
      ).session(session);

      if (!selectedPlan) {
        throw new ApiError(404, "Selected plan not found");
      }

      const subscription = await createSubscriptionForPayment({
        userId: payment.user,
        plan: selectedPlan,
        session,
      });

      const now = new Date();

      payment.status = "success";
      payment.providerPaymentId = razorpayPayment.id;
      payment.subscription = subscription._id;
      payment.verifiedAt = now;

      payment.webhookEventIds.push(eventId);

      await payment.save({ session });

      newlyConfirmed = true;

      result = {
        payment,
        subscription,
      };
    });

    // Send notification outside the transaction.
    if (newlyConfirmed) {
      await createNotification({
        userId: result.payment.user,
        title: "Premium activated!",
        message: "Your premium subscription is now active.",
        type: "subscription",
        link: "/profile",
      });
    }

    return result;
  } finally {
    await session.endSession();
  }
};