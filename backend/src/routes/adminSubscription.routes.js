import express from "express";

import {
  getSubscriptionStats,
  getAllSubscriptions,
  getSubscriptionDetails,
  createSubscription,
  updateSubscription,
  deleteSubscription,
} from "../controllers/adminSubscription.controller.js";

import authMiddleware from "../middleware/auth.middleware.js";
import authorizeRoles from "../middleware/role.middleware.js";

const router = express.Router();

router.use(authMiddleware);
router.use(authorizeRoles("admin"));

router.get("/stats", getSubscriptionStats);

// Create subscription
router.post("/", createSubscription);

// Existing list
router.get("/", getAllSubscriptions);

// Update and delete
router.patch("/:id", updateSubscription);
router.delete("/:id", deleteSubscription);

// Details
router.get("/:id", getSubscriptionDetails);

export default router;