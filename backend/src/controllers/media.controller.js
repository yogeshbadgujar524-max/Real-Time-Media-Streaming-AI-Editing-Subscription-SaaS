import mongoose from "mongoose";

import {
  uploadMediaFile,
  getMediaFile,
  checkMediaAccess,
  deleteMediaFile,
} from "../services/media.service.js";

import User from "../models/User.model.js";

import { getGridFSBucket } from "../config/gridfs.js";

import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

const upload = (mediaType) =>
  asyncHandler(async (req, res) => {
    const result = await uploadMediaFile(
      req.file,
      mediaType,
      req.user._id
    );

    res.status(201).json(
      new ApiResponse(201, "Media uploaded successfully", {
        media: result,
      })
    );
  });

export const uploadAudio = upload("audio");
export const uploadImage = upload("image");
export const uploadVideo = upload("video");

export const streamMedia = asyncHandler(async (req, res) => {
  const file = await getMediaFile(req.params.id);

  await checkMediaAccess(file, req.user);

  const bucket = getGridFSBucket();

  const fileSize = file.length;
  const range = req.headers.range;

  res.setHeader(
    "Content-Type",
    file.contentType || "application/octet-stream"
  );

  res.setHeader("Accept-Ranges", "bytes");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Content-Disposition", "inline");

  // Full file request
  if (!range) {
    res.status(200);

    res.setHeader("Content-Length", fileSize);

    const stream = bucket.openDownloadStream(file._id);

    stream.on("error", (error) => {
      if (!res.headersSent) {
        res.status(500).end();
      } else {
        res.destroy(error);
      }
    });

    return stream.pipe(res);
  }

  // Support a single byte range.
  const matches = range.match(/^bytes=(\d*)-(\d*)$/);

  if (!matches) {
    res.setHeader("Content-Range", `bytes */${fileSize}`);
    return res.status(416).end();
  }

  let start;
  let end;

  if (matches[1] === "") {
    const suffixLength = Number(matches[2]);

    if (!Number.isSafeInteger(suffixLength) || suffixLength <= 0) {
      res.setHeader("Content-Range", `bytes */${fileSize}`);
      return res.status(416).end();
    }

    start = Math.max(fileSize - suffixLength, 0);
    end = fileSize - 1;
  } else {
    start = Number(matches[1]);
    end = matches[2] === "" ? fileSize - 1 : Number(matches[2]);
  }

  if (
    !Number.isSafeInteger(start) ||
    !Number.isSafeInteger(end) ||
    start < 0 ||
    start >= fileSize ||
    end < start
  ) {
    res.setHeader("Content-Range", `bytes */${fileSize}`);
    return res.status(416).end();
  }

  end = Math.min(end, fileSize - 1);

  res.status(206);

  res.setHeader(
    "Content-Range",
    `bytes ${start}-${end}/${fileSize}`
  );

  res.setHeader("Content-Length", end - start + 1);

  const stream = bucket.openDownloadStream(file._id, {
    start,
    end: end + 1,
  });

  stream.on("error", (error) => {
    if (!res.headersSent) {
      res.status(500).end();
    } else {
      res.destroy(error);
    }
  });

  stream.pipe(res);
});

export const removeMedia = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new ApiError(400, "Invalid media ID");
  }

  await deleteMediaFile(req.params.id);

  res.status(200).json(
    new ApiResponse(200, "Media deleted successfully", null)
  );
});


export const uploadAvatar = asyncHandler(async (req, res) => {
  const result = await uploadMediaFile(
    req.file,
    "image",
    req.user._id,
    { purpose: "avatar" }
  );

  try {
    const user = await User.findById(req.user._id);

    if (!user || user.isBlocked) {
      throw new ApiError(404, "User not found");
    }

    user.avatar = result.fileId.toString();
    await user.save();

    res.status(201).json(
      new ApiResponse(201, "Profile picture updated successfully", {
        media: result,
        user: {
          id: user._id,
          name: user.name,
          username: user.username,
          email: user.email,
          role: user.role,
          avatar: user.avatar,
          bio: user.bio,
        },
      })
    );
  } catch (error) {
    // Remove the newly uploaded file if saving the user fails.
    await deleteMediaFile(result.fileId).catch(() => { });
    throw error;
  }
});


export const checkMediaAccessController = asyncHandler(
  async (req, res) => {
    const file = await getMediaFile(req.params.id);

    await checkMediaAccess(file, req.user);

    res.status(200).json(
      new ApiResponse(200, "Media access granted", {
        canPlay: true,
      })
    );
  }
);


export const downloadMedia = asyncHandler(async (req, res) => {
  const file = await getMediaFile(req.params.id);

  // Reuse existing free/premium subscription access checks.
  await checkMediaAccess(file, req.user);

  const bucket = getGridFSBucket();

  // Use the original uploaded filename, but sanitize it for HTTP headers.
  const originalName = file.metadata?.originalName || file.filename || "song";

  const safeFilename = originalName
    .replace(/[\r\n"]/g, "")
    .replace(/[\\/]/g, "_")
    .trim() || "song";

  res.setHeader(
    "Content-Type",
    file.contentType || "application/octet-stream"
  );

  res.setHeader(
    "Content-Disposition",
    `attachment; filename="${safeFilename}"`
  );

  res.setHeader("Content-Length", file.length);
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cache-Control", "private, no-store");

  const stream = bucket.openDownloadStream(file._id);

  stream.on("error", (error) => {
    if (!res.headersSent) {
      res.status(500).end();
    } else {
      res.destroy(error);
    }
  });

  return stream.pipe(res);
});
