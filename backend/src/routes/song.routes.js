import express from "express";

import {
  create,
  getAll,
  getAllAdmin,
  getFeatured,
  getOne,
  update,
  remove,
} from "../controllers/song.controller.js";

import authMiddleware from "../middleware/auth.middleware.js";
import authorizeRoles from "../middleware/role.middleware.js";

const router = express.Router();

// Public routes
router.get("/", getAll);
router.get("/featured", getFeatured);

// Admin listing — must be before /:id
router.get(
  "/admin",
  authMiddleware,
  authorizeRoles("admin"),
  getAllAdmin
);
router.get("/:id", getOne);

// Admin routes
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