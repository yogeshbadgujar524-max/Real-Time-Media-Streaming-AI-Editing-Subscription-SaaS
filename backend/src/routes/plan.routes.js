import { Router } from "express";

import {
  createPlanController,
  getPlansController,
  updatePlanController,
  deletePlanController,
} from "../controllers/plan.controller.js";

import authMiddleware from "../middleware/auth.middleware.js";
import authorizeRoles from "../middleware/role.middleware.js";
import optionalAuth from "../middleware/optionalAuth.middleware.js";

const router = Router();

router.get("/", optionalAuth, getPlansController);

router.post(
  "/",
  authMiddleware,
  authorizeRoles("admin"),
  createPlanController
);

router.patch(
  "/:id",
  authMiddleware,
  authorizeRoles("admin"),
  updatePlanController
);

router.delete(
  "/:id",
  authMiddleware,
  authorizeRoles("admin"),
  deletePlanController
);

export default router;