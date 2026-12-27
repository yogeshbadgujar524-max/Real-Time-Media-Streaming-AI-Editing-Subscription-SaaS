import express from "express";

import {
  uploadAudio,
  uploadImage,
  uploadVideo,
  uploadAvatar,
  streamMedia,
  removeMedia,
  downloadMedia,
  checkMediaAccessController,
} from "../controllers/media.controller.js";

import authMiddleware from "../middleware/auth.middleware.js";
import optionalAuth from "../middleware/optionalAuth.middleware.js";
import authorizeRoles from "../middleware/role.middleware.js";

import { uploadMedia } from "../middleware/upload.middleware.js";

const router = express.Router();

// Admin uploads
router.post(
  "/upload/audio",
  authMiddleware,
  authorizeRoles("admin"),
  uploadMedia("audio"),
  uploadAudio
);

router.post(
  "/upload/image",
  authMiddleware,
  authorizeRoles("admin"),
  uploadMedia("image"),
  uploadImage
);


// Authenticated user profile picture upload
router.post(
  "/upload/avatar",
  authMiddleware,
  uploadMedia("image"),
  uploadAvatar
);


router.post(
  "/upload/video",
  authMiddleware,
  authorizeRoles("admin"),
  uploadMedia("video"),
  uploadVideo
);

router.get("/:id/access", optionalAuth, checkMediaAccessController);

router.get("/:id/download", optionalAuth, downloadMedia);

router.get("/:id", optionalAuth, streamMedia);

// Public or subscription-protected streaming
router.get("/:id", optionalAuth, streamMedia);

// Admin deletion
router.delete(
  "/:id",
  authMiddleware,
  authorizeRoles("admin"),
  removeMedia
);



export default router;