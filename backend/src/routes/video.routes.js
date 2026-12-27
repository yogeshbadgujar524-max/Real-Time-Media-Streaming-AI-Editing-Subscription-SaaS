import express from "express";

import {
  create,
  getAll,
  getFeatured,
  getOne,
  update,
  remove,
} from "../controllers/video.controller.js";

import authMiddleware from "../middleware/auth.middleware.js";
import authorizeRoles from "../middleware/role.middleware.js";

import { getAdminAll } from "../controllers/video.controller.js";

const router = express.Router();

// Public
router.get("/", getAll);
router.get("/featured", getFeatured);

router.get(
  "/admin",
  authMiddleware,
  authorizeRoles("admin"),
  getAdminAll
);

router.get("/:id", getOne);

// Admin
router.post(
  "/",
  authMiddleware,
  authorizeRoles("admin"),
  create
);

router.patch(
  "/:id",
  authMiddleware,
  authorizeRoles("admin"),
  update
);

router.delete(
  "/:id",
  authMiddleware,
  authorizeRoles("admin"),
  remove
);

export default router;