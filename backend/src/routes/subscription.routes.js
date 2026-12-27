
import { Router } from "express";

import {
  getMySubscription,
  getMySubscriptionHistory,
  cancelMySubscription,
} from "../controllers/subscription.controller.js";

import authMiddleware from "../middleware/auth.middleware.js";

const router = Router();

router.use(authMiddleware);

router.get("/me", getMySubscription);

router.get("/history", getMySubscriptionHistory);

router.patch("/cancel", cancelMySubscription);

export default router;
