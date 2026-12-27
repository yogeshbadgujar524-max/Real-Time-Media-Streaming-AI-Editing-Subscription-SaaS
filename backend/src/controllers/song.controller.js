import {
  createCategorySong,
  createStandaloneSong,
  getSongs,
  getAdminSongs,
  getFeaturedSongs,
  getSongById,
  updateSong,
  deleteSong,
} from "../services/song.service.js";

import {
  createSongSchema,
  updateSongSchema,
  createStandaloneSongSchema,
} from "../validators/song.validator.js";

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
  const isCategorySong = Boolean(req.body.category);

  const data = isCategorySong
    ? createSongSchema.parse(req.body)
    : createStandaloneSongSchema.parse(req.body);

  const song = isCategorySong
    ? await createCategorySong(data)
    : await createStandaloneSong(data);

  res.status(201).json(
    new ApiResponse(201, "Song created successfully", {
      song,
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

  const result = await getSongs({
    page,
    limit,
    search: req.query.search?.trim(),
    category: req.query.category,
    accessType,
    featured: parseBoolean(req.query.featured, "featured"),
  });

  res.status(200).json(
    new ApiResponse(200, "Songs fetched successfully", result)
  );
});

export const getFeatured = asyncHandler(async (req, res) => {
  const songs = await getFeaturedSongs();

  res.status(200).json(
    new ApiResponse(200, "Featured songs fetched successfully", {
      songs,
    })
  );
});

export const getOne = asyncHandler(async (req, res) => {
  const song = await getSongById(req.params.id);

  res.status(200).json(
    new ApiResponse(200, "Song fetched successfully", {
      song,
    })
  );
});

export const update = asyncHandler(async (req, res) => {
  const data = updateSongSchema.parse(req.body);

  const song = await updateSong(req.params.id, data);

  res.status(200).json(
    new ApiResponse(200, "Song updated successfully", {
      song,
    })
  );
});

export const remove = asyncHandler(async (req, res) => {
  await deleteSong(req.params.id);

  res.status(200).json(
    new ApiResponse(200, "Song deleted successfully", null)
  );
});

export const getAllAdmin = asyncHandler(async (req, res) => {
  const page = Number(req.query.page ?? 1);
  const limit = Number(req.query.limit ?? 10);

  if (
    !Number.isInteger(page) ||
    page < 1 ||
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 50
  ) {
    throw new ApiError(400, "Invalid pagination parameters");
  }

  const result = await getAdminSongs({
    page,
    limit,
    search: req.query.search?.trim(),
  });

  res.status(200).json(
    new ApiResponse(200, "Admin songs fetched successfully", result)
  );
});