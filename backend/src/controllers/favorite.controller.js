import {
  addFavorite,
  removeFavorite,
  getUserFavorites,
  checkFavorite,
} from "../services/favorite.service.js";

import { favoriteSchema } from "../validators/favorite.validator.js";

import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

export const add = asyncHandler(async (req, res) => {
  const { songId } = favoriteSchema.parse(req.body);

  const favorite = await addFavorite(
    req.user._id,
    songId
  );

  res.status(200).json(
    new ApiResponse(200, "Song added to favorites", {
      favorite,
    })
  );
});

export const remove = asyncHandler(async (req, res) => {
  const { songId } = favoriteSchema.parse(req.body);

  await removeFavorite(
    req.user._id,
    songId
  );

  res.status(200).json(
    new ApiResponse(200, "Song removed from favorites", null)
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

  const result = await getUserFavorites(
    req.user._id,
    page,
    limit
  );

  res.status(200).json(
    new ApiResponse(200, "Favorites fetched successfully", result)
  );
});

export const check = asyncHandler(async (req, res) => {
  const { songId } = req.params;

  const parsed = favoriteSchema.parse({ songId });

  const isFavorite = await checkFavorite(
    req.user._id,
    parsed.songId
  );

  res.status(200).json(
    new ApiResponse(200, "Favorite status fetched", {
      isFavorite,
    })
  );
});