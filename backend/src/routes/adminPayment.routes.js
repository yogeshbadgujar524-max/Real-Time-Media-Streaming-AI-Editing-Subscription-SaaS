
import express from "express";

import {
  getPaymentStats,
  getAllPayments,
  getPaymentDetails,
} from "../controllers/adminPayment.controller.js";

import authMiddleware from "../middleware/auth.middleware.js";
import authorizeRoles from "../middleware/role.middleware.js";

const router = express.Router();

router.use(authMiddleware);
router.use(authorizeRoles("admin"));

router.get("/stats", getPaymentStats);
router.get("/", getAllPayments);
router.get("/:id", getPaymentDetails);

export default router;
