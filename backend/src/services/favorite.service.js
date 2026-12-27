import Favorite from "../models/Favorite.model.js";
import Song from "../models/Song.model.js";

import ApiError from "../utils/ApiError.js";

export const addFavorite = async (userId, songId) => {
  // Check whether the song exists and is published.
  const song = await Song.findOne({
    _id: songId,
    isPublished: true,
  });

  if (!song) {
    throw new ApiError(404, "Song not found");
  }

  // Prevent duplicate favorites.
  const favorite = await Favorite.findOneAndUpdate(
    {
      user: userId,
      song: songId,
    },
    {
      $setOnInsert: {
        user: userId,
        song: songId,
      },
    },
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    }
  );

  return favorite;
};

export const removeFavorite = async (userId, songId) => {
  const favorite = await Favorite.findOneAndDelete({
    user: userId,
    song: songId,
  });

  if (!favorite) {
    throw new ApiError(404, "Favorite not found");
  }

  return true;
};

export const getUserFavorites = async (
  userId,
  page = 1,
  limit = 12
) => {
  const skip = (page - 1) * limit;

  const filter = {
    user: userId,
  };

  const [favorites, total] = await Promise.all([
    Favorite.find(filter)
      .populate({
        path: "song",
        match: {
          isPublished: true,
        },
        populate: {
          path: "category",
          select: "name slug",
        },
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Favorite.countDocuments(filter),
  ]);

  // Do not return deleted or unpublished songs.
  const songs = favorites
    .filter((favorite) => favorite.song)
    .map((favorite) => ({
      favoriteId: favorite._id,
      favoritedAt: favorite.createdAt,
      song: favorite.song,
    }));

  return {
    favorites: songs,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPreviousPage: page > 1,
    },
  };
};

export const checkFavorite = async (userId, songId) => {
  const favorite = await Favorite.exists({
    user: userId,
    song: songId,
  });

  return Boolean(favorite);
};