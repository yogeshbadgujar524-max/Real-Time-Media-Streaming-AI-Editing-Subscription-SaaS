import { Router } from "express";

import authMiddleware from "../middleware/auth.middleware.js";
import authorizeRoles from "../middleware/role.middleware.js";

import {
  getDashboardStatsController,
} from "../controllers/dashboard.controller.js";

const router = Router();

router.get(
  "/stats",
  authMiddleware,
  authorizeRoles("admin"),
  getDashboardStatsController
);

export default router;