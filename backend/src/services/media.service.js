import fs from "node:fs/promises";
import { createReadStream } from "node:fs";
import { pipeline } from "node:stream/promises";
import { randomUUID } from "node:crypto";

import mongoose from "mongoose";
import { fileTypeFromFile } from "file-type";

import { getGridFSBucket } from "../config/gridfs.js";

import Song from "../models/Song.model.js";
import Video from "../models/Video.model.js";
import Category from "../models/Category.model.js";
import Subscription from "../models/Subscription.model.js";

import ApiError from "../utils/ApiError.js";

import { requireActiveSubscription } from "./subscription.service.js";

import Gallery from "../models/Gallery.model.js";


const allowedFileTypes = {
  audio: ["mp3", "wav", "m4a"],
  image: ["jpg", "png", "webp", "gif"],
  video: ["mp4", "webm", "mov"],
};

export const uploadMediaFile = async (
  file,
  mediaType,
  userId,
  extraMetadata = {}

) => {
  if (!file) {
    throw new ApiError(400, "Please select a file");
  }

  const bucket = getGridFSBucket();

  let uploadStream;

  try {
    const detectedType = await fileTypeFromFile(file.path);

    if (
      !detectedType ||
      !allowedFileTypes[mediaType].includes(detectedType.ext)
    ) {
      throw new ApiError(400, "Invalid file content or format");
    }

    const filename = `${randomUUID()}.${detectedType.ext}`;

    uploadStream = bucket.openUploadStream(filename, {
      contentType: detectedType.mime,

      metadata: {
        mediaType,
        ownerId: userId.toString(),
        originalName: file.originalname,
        verified: true,
        ...extraMetadata,
      },
    });

    await pipeline(
      createReadStream(file.path),
      uploadStream
    );

    return {
      fileId: uploadStream.id,
      filename,
      mediaType,
      mimeType: detectedType.mime,
      size: file.size,
      url: `/api/media/${uploadStream.id}`,
    };
  } catch (error) {
    if (uploadStream?.id) {
      try {
        await bucket.delete(uploadStream.id);
      } catch {
        // Preserve the original upload error.
      }
    }

    throw error;
  } finally {
    await fs.unlink(file.path).catch(() => { });
  }
};



// Retrive media
export const getMediaFile = async (fileId) => {
  if (!mongoose.isValidObjectId(fileId)) {
    throw new ApiError(400, "Invalid media ID");
  }

  const bucket = getGridFSBucket();

  const files = await bucket.find({
    _id: new mongoose.Types.ObjectId(fileId),
  }).toArray();

  if (!files.length) {
    throw new ApiError(404, "Media not found");
  }

  return files[0];
};

export const checkMediaAccess = async (file, user) => {
  const fileId = file._id;
  const mediaType = file.metadata?.mediaType;
  const ownerId = file.metadata?.ownerId;

  // Admins can access all media.
  if (user?.role === "admin") {
    return true;
  }

  const isOwner =
    ownerId && user?._id && ownerId === user._id.toString();

  // Audio access
  if (mediaType === "audio") {
    const song = await Song.findOne({
      audioFileId: fileId,
    }).select("songType accessType isPublished");

    if (!song) {
      if (isOwner) return true;

      throw new ApiError(404, "Media is not attached to content");
    }

    if (!song.isPublished) {
      throw new ApiError(404, "Media not found");
    }

    // Only premium standalone library songs require a subscription.
    if (
      song.songType === "library" &&
      song.accessType === "premium"
    ) {
      await requireActiveSubscription(user?._id);
    }

    return true;
  }

  // Video access
  if (mediaType === "video") {
    const video = await Video.findOne({
      videoFileId: fileId,
    }).select("accessType isPublished");

    if (!video) {
      if (isOwner) return true;

      throw new ApiError(404, "Media is not attached to content");
    }

    if (!video.isPublished) {
      throw new ApiError(404, "Media not found");
    }

    if (video.accessType === "premium") {
      await requireActiveSubscription(user?._id);
    }

    return true;
  }

  // Image access
  if (mediaType === "image") {
    // Profile avatars are public.
    if (file.metadata?.purpose === "avatar") {
      return true;
    }

    const [song, video, category, gallery] = await Promise.all([
      Song.exists({ coverFileId: fileId }),
      Video.exists({ thumbnailFileId: fileId }),
      Category.exists({ imageFileId: fileId }),
      Gallery.exists({ imageFileId: fileId, isPublished: true, }),
    ]);

    if (!song && !video && !category && !gallery) {
      if (isOwner) return true;

      throw new ApiError(404, "Media is not attached to content");
    }
  }

  return true;
};

const checkPremiumAccess = async (user) => {
  if (!user) {
    throw new ApiError(401, "Please log in to access premium media");
  }

  const now = new Date();

  const subscription = await Subscription.findOne({
    user: user._id,
    status: "active",
    startDate: { $lte: now },
    endDate: { $gt: now },
  });

  if (!subscription) {
    throw new ApiError(403, "An active premium subscription is required");
  }

  return true;
};


// Delete media

export const deleteMediaFile = async (fileId) => {
  const file = await getMediaFile(fileId);

  const [song, video, category] = await Promise.all([
    Song.exists({
      $or: [
        { audioFileId: file._id },
        { coverFileId: file._id },
      ],
    }),

    Video.exists({
      $or: [
        { videoFileId: file._id },
        { thumbnailFileId: file._id },
      ],
    }),

    Category.exists({
      imageFileId: file._id,
    }),
  ]);

  if (song || video || category) {
    throw new ApiError(
      409,
      "Cannot delete media currently used by content"
    );
  }

  const bucket = getGridFSBucket();

  await bucket.delete(file._id);

  return true;
};