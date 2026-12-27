import { Router } from "express";

import authMiddleware from "../middleware/auth.middleware.js";
import authorizeRoles from "../middleware/role.middleware.js";

import {
  listCategories,
  addCategory,
  categoryDetails,
  editCategory,
  changeCategoryStatus,
  removeCategory,
} from "../controllers/adminCategory.controller.js";

const router = Router();

router.use(authMiddleware);
router.use(authorizeRoles("admin"));

router.get("/", listCategories);
router.post("/", addCategory);
router.get("/:id", categoryDetails);
router.patch("/:id", editCategory);
router.patch("/:id/status", changeCategoryStatus);
router.delete("/:id", removeCategory);

export default router;