import express from "express";

import {
  create,
  getAll,
  getBySlug,
  update,
  remove,
} from "../controllers/category.controller.js";

import authMiddleware from "../middleware/auth.middleware.js";
import authorizeRoles from "../middleware/role.middleware.js";

const router = express.Router();

// Public categories
router.get("/", getAll);
router.get("/:slug", getBySlug);

// Admin-only category management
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