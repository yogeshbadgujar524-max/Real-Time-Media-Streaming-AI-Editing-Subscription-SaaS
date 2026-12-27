import crypto from "node:crypto";

import { env } from "../config/env.js";

import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";

import {
  createMockOrderSchema,
} from "../validators/payment.validator.js";

import {
  createMockOrder,
  confirmMockPayment,
  createRazorpayOrder,
  verifyRazorpayPayment,
  processRazorpayWebhook,
} from "../services/payment.service.js";


export const createMockOrderController = asyncHandler(
  async (req, res) => {
    const { planId } = createMockOrderSchema.parse(req.body);

    const order = await createMockOrder(req.user._id, planId);

    res.status(201).json(
      new ApiResponse(201, "Mock order created", order)
    );
  }
);

export const confirmMockPaymentController = asyncHandler(
  async (req, res) => {
    const paymentId = req.body.paymentId;

    if (!/^[0-9a-fA-F]{24}$/.test(paymentId || "")) {
      throw new ApiError(400, "Invalid payment ID");
    }

    const result = await confirmMockPayment(
      req.user._id,
      paymentId
    );

    res.status(200).json(
      new ApiResponse(
        200,
        "Mock payment confirmed successfully",
        result
      )
    );
  }
);


export const createRazorpayOrderController = asyncHandler(
  async (req, res) => {
    const { planId } = createMockOrderSchema.parse(req.body);

    const order = await createRazorpayOrder(
      req.user._id,
      planId
    );

    res.status(201).json(
      new ApiResponse(
        201,
        "Razorpay order created successfully",
        order
      )
    );
  }
);


export const verifyRazorpayPaymentController = asyncHandler(
  async (req, res) => {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (
      typeof razorpay_order_id !== "string" ||
      !razorpay_order_id.trim() ||
      typeof razorpay_payment_id !== "string" ||
      !razorpay_payment_id.trim() ||
      typeof razorpay_signature !== "string" ||
      !/^[a-f0-9]{64}$/i.test(razorpay_signature)
    ) {
      throw new ApiError(400, "Invalid Razorpay payment details");
    }

    const result = await verifyRazorpayPayment(
      req.user._id,
      {
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
      }
    );

    res.status(200).json(
      new ApiResponse(
        200,
        "Payment verified and subscription activated successfully",
        result
      )
    );
  }
);


export const razorpayWebhookController = asyncHandler(
  async (req, res) => {
    const signature = req.headers["x-razorpay-signature"];
    const eventId = req.headers["x-razorpay-event-id"];

    if (
      typeof signature !== "string" ||
      !/^[a-f0-9]{64}$/i.test(signature)
    ) {
      throw new ApiError(400, "Invalid webhook signature");
    }

    if (
      typeof eventId !== "string" ||
      !eventId.trim()
    ) {
      throw new ApiError(400, "Missing webhook event ID");
    }

    if (!Buffer.isBuffer(req.rawBody)) {
      throw new ApiError(
        400,
        "Raw webhook body is unavailable"
      );
    }

    // Verify the signature against the original raw request body.
    const expectedSignature = crypto
      .createHmac("sha256", env.RAZORPAY_WEBHOOK_SECRET)
      .update(req.rawBody)
      .digest("hex");

    const received = Buffer.from(signature, "hex");
    const expected = Buffer.from(expectedSignature, "hex");

    if (
      received.length !== expected.length ||
      !crypto.timingSafeEqual(received, expected)
    ) {
      throw new ApiError(400, "Webhook signature verification failed");
    }

    const { event, payload } = req.body || {};

    if (typeof event !== "string") {
      throw new ApiError(400, "Invalid webhook event");
    }

    const result = await processRazorpayWebhook({
      event,
      eventId,
      payload,
    });

    return res.status(200).json({
      success: true,
      message: result?.message || "Webhook processed successfully",
    });
  }
);