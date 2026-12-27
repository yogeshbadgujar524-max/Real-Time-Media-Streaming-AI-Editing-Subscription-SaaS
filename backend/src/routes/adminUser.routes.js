
import { Router } from "express";

import authMiddleware from "../middleware/auth.middleware.js";
import authorizeRoles from "../middleware/role.middleware.js";

import {
  getAllUsersController,
  getUserDetailsController,
  updateUserStatusController,
} from "../controllers/adminUser.controller.js";

const router = Router();

router.use(authMiddleware);
router.use(authorizeRoles("admin"));

router.get("/", getAllUsersController);

router.get("/:id", getUserDetailsController);

router.patch("/:id/status", updateUserStatusController);

export default router;
