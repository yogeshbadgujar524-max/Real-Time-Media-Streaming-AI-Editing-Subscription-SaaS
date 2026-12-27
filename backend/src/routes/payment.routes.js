import { Router } from "express";

import authMiddleware from "../middleware/auth.middleware.js";

import {
  createMockOrderController,
  confirmMockPaymentController,
  createRazorpayOrderController,
  verifyRazorpayPaymentController,
  razorpayWebhookController,
} from "../controllers/payment.controller.js";

const router = Router();

// Public endpoint, but protected by Razorpay signature verification.
router.post(
  "/razorpay/webhook",
  razorpayWebhookController
);

// All remaining payment endpoints require user authentication.
router.use(authMiddleware);

// Mock payment
router.post("/mock/create-order", createMockOrderController);
router.post("/mock/confirm", confirmMockPaymentController);

// Razorpay
router.post(
  "/razorpay/create-order",
  createRazorpayOrderController
);

router.post(
  "/razorpay/verify",
  verifyRazorpayPaymentController
);

export default router;