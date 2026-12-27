
import express from "express";

import {
  getPublicImages,
  getAdminImages,
  uploadGalleryImage,
  editGalleryImage,
  publishGalleryImage,
  deleteGalleryImage,
} from "../controllers/gallery.controller.js";

import authMiddleware from "../middleware/auth.middleware.js";
import authorizeRoles from "../middleware/role.middleware.js";
import { uploadMedia } from "../middleware/upload.middleware.js";

const router = express.Router();

// Public: published images only.
router.get("/", getPublicImages);

// Admin: all images, including unpublished.
router.get(
  "/admin",
  authMiddleware,
  authorizeRoles("admin"),
  getAdminImages
);

// Admin: upload an image.
router.post(
  "/",
  authMiddleware,
  authorizeRoles("admin"),
  uploadMedia("image"),
  uploadGalleryImage
);

// Admin: replace an existing image.
router.patch(
  "/:id/image",
  authMiddleware,
  authorizeRoles("admin"),
  uploadMedia("image"),
  editGalleryImage
);

// Admin: publish or unpublish.
router.patch(
  "/:id/publish",
  authMiddleware,
  authorizeRoles("admin"),
  publishGalleryImage
);

// Admin: delete an image.
router.delete(
  "/:id",
  authMiddleware,
  authorizeRoles("admin"),
  deleteGalleryImage
);

export default router;
