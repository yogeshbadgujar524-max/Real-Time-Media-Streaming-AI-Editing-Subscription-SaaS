import multer from "multer";
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";

import { env } from "../config/env.js";
import ApiError from "../utils/ApiError.js";

const tempDirectory = path.resolve(
  process.cwd(),
  "uploads/temporary"
);

fs.mkdirSync(tempDirectory, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, tempDirectory);
  },

  filename: (req, file, cb) => {
    cb(null, randomUUID());
  },
});

const allowedMimeTypes = {
  audio: [
    "audio/mpeg",
    "audio/mp3",
    "audio/wav",
    "audio/x-wav",
    "audio/mp4",
    "audio/x-m4a",
  ],

  image: [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
  ],

  video: [
    "video/mp4",
    "video/webm",
    "video/quicktime",
  ],
};

export const uploadMedia = (mediaType) => {
  if (!allowedMimeTypes[mediaType]) {
    throw new Error("Invalid media type configuration");
  }

  const uploader = multer({
    storage,

    limits: {
      fileSize: env.MAX_FILE_SIZE,
      files: 1,
    },

    fileFilter: (req, file, cb) => {
      if (!allowedMimeTypes[mediaType].includes(file.mimetype)) {
        return cb(
          new ApiError(400, `Unsupported ${mediaType} format`)
        );
      }

      cb(null, true);
    },
  });

  return uploader.single("file");
};