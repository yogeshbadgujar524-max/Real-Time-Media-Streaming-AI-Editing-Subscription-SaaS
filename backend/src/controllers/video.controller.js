import {
  createVideo,
  getVideos,
  getFeaturedVideos,
  getVideoById,
  updateVideo,
  deleteVideo,
} from "../services/video.service.js";

import {
  createVideoSchema,
  updateVideoSchema,
} from "../validators/video.validator.js";

import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

const parseBoolean = (value, field) => {
  if (value === undefined) return undefined;

  if (value === "true") return true;
  if (value === "false") return false;

  throw new ApiError(400, `Invalid ${field} value`);
};

export const create = asyncHandler(async (req, res) => {
  const data = createVideoSchema.parse(req.body);

  const video = await createVideo(data);

  res.status(201).json(
    new ApiResponse(201, "Video created successfully", {
      video,
    })
  );
});

export const getAll = asyncHandler(async (req, res) => {
  const page = Number(req.query.page ?? 1);
  const limit = Number(req.query.limit ?? 12);

  if (
    !Number.isInteger(page) ||
    page < 1 ||
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 50
  ) {
    throw new ApiError(400, "Invalid pagination parameters");
  }

  const accessType = req.query.accessType;

  if (
    accessType !== undefined &&
    !["free", "premium"].includes(accessType)
  ) {
    throw new ApiError(400, "Invalid accessType");
  }

  const result = await getVideos({
    page,
    limit,
    search: req.query.search?.trim(),
    category: req.query.category,
    accessType,
    featured: parseBoolean(req.query.featured, "featured"),
  });

  res.status(200).json(
    new ApiResponse(200, "Videos fetched successfully", result)
  );
});

export const getFeatured = asyncHandler(async (req, res) => {
  const videos = await getFeaturedVideos();

  res.status(200).json(
    new ApiResponse(200, "Featured videos fetched successfully", {
      videos,
    })
  );
});

export const getOne = asyncHandler(async (req, res) => {
  const video = await getVideoById(req.params.id);

  res.status(200).json(
    new ApiResponse(200, "Video fetched successfully", {
      video,
    })
  );
});

export const update = asyncHandler(async (req, res) => {
  const data = updateVideoSchema.parse(req.body);

  const video = await updateVideo(req.params.id, data);

  res.status(200).json(
    new ApiResponse(200, "Video updated successfully", {
      video,
    })
  );
});

export const remove = asyncHandler(async (req, res) => {
  await deleteVideo(req.params.id);

  res.status(200).json(
    new ApiResponse(200, "Video deleted successfully", null)
  );
});


export const getAdminAll = asyncHandler(async (req, res) => {
  const page = Number(req.query.page ?? 1);
  const limit = Number(req.query.limit ?? 12);

  if (
    !Number.isInteger(page) ||
    page < 1 ||
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 50
  ) {
    throw new ApiError(400, "Invalid pagination parameters");
  }

  const accessType = req.query.accessType;

  if (
    accessType !== undefined &&
    !["free", "premium"].includes(accessType)
  ) {
    throw new ApiError(400, "Invalid accessType");
  }

  const result = await getVideos({
    page,
    limit,
    search: req.query.search?.trim(),
    category: req.query.category,
    accessType,
    featured: parseBoolean(req.query.featured, "featured"),
    includeUnpublished: true,
  });

  res.status(200).json(
    new ApiResponse(200, "Admin videos fetched successfully", result)
  );
});