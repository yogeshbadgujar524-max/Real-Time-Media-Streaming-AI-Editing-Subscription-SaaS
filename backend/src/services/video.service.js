import mongoose from "mongoose";

import Video from "../models/Video.model.js";
import Song from "../models/Song.model.js";
import Category from "../models/Category.model.js";

import ApiError from "../utils/ApiError.js";

const categorySongData = (songs, categoryId) =>
  songs.map((song) => ({
    title: song.title,
    artist: song.artist,
    description: song.description || "",
    songType: "category",
    category: categoryId,
    audioFileId: song.audioFileId,
    coverFileId: song.coverFileId || null,
    accessType: "free",
    isFeatured: song.isFeatured ?? false,
    isPublished: song.isPublished ?? false,
    duration: song.duration ?? 0,
  }));

const populateVideo = (query, includeUnpublished = false) =>
  query
    .populate("category", "name slug")
    .populate({
      path: "songs",
      match: includeUnpublished
        ? { songType: "category" }
        : {
          songType: "category",
          isPublished: true,
        },
      select:
        "title artist description audioFileId coverFileId duration songType category accessType isFeatured isPublished",
    });

// CREATE VIDEO WITH MULTIPLE SONGS

export const createVideo = async (data) => {
  const category = await Category.findById(data.category);

  if (!category) {
    throw new ApiError(404, "Category not found");
  }

  const session = await mongoose.startSession();

  let videoId;

  try {
    await session.withTransaction(async () => {
      const [video] = await Video.create(
        [
          {
            ...data,
            songs: [],
          },
        ],
        { session }
      );

      videoId = video._id;

      if (data.songs?.length) {
        const createdSongs = await Song.create(
          categorySongData(data.songs, category._id),
          {
            session,
            ordered: true,
          }
        );

        video.songs = createdSongs.map((song) => song._id);

        await video.save({ session });
      }
    });
  } finally {
    await session.endSession();
  }

  return populateVideo(
    Video.findById(videoId),
    true
  );
};

// GET VIDEOS

export const getVideos = async (query) => {
  const {
    page = 1,
    limit = 12,
    search,
    category,
    accessType,
    featured,
    includeUnpublished = false,
  } = query;

  const filter = {};

  if (!includeUnpublished) {
    filter.isPublished = true;
  }

  if (accessType) {
    filter.accessType = accessType;
  }

  if (featured !== undefined) {
    filter.isFeatured = featured;
  }

  if (search) {
    const escapedSearch = search.replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    filter.$or = [
      { title: { $regex: escapedSearch, $options: "i" } },
      { description: { $regex: escapedSearch, $options: "i" } },
    ];
  }

  // Category is received as a slug, not an ObjectId.
  if (category) {
    const categoryFilter = {
      slug: category,
    };

    if (!includeUnpublished) {
      categoryFilter.isPublished = true;
    }

    const categoryDoc = await Category.findOne(
      categoryFilter
    ).select("_id");

    if (!categoryDoc) {
      throw new ApiError(404, "Category not found");
    }

    filter.category = categoryDoc._id;
  }

  const skip = (page - 1) * limit;

  const [videos, total] = await Promise.all([
    populateVideo(
      Video.find(filter)
        .select("-__v")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      includeUnpublished
    ).lean(),

    Video.countDocuments(filter),
  ]);

  return {
    videos,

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

// FEATURED VIDEOS

export const getFeaturedVideos = async () => {
  return populateVideo(
    Video.find({
      isPublished: true,
      isFeatured: true,
    })
      .sort({ createdAt: -1 })
      .limit(8)
  ).lean();
};

// SINGLE VIDEO

export const getVideoById = async (videoId) => {
  const video = await populateVideo(
    Video.findOne({
      _id: videoId,
      isPublished: true,
    })
  ).lean();

  if (!video) {
    throw new ApiError(404, "Video not found");
  }

  return video;
};

// UPDATE VIDEO AND ADD NEW SONGS

export const updateVideo = async (videoId, data) => {
  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const video = await Video.findById(videoId).session(session);

      if (!video) {
        throw new ApiError(404, "Video not found");
      }

      if (data.category) {
        const category = await Category.findById(
          data.category
        ).session(session);

        if (!category) {
          throw new ApiError(404, "Category not found");
        }
      }

      const updatedData = {
        ...video.toObject(),
        ...data,
      };

      if (
        !updatedData.videoFileId &&
        !updatedData.youtubeUrl
      ) {
        throw new ApiError(
          400,
          "Video must have a video file or YouTube URL"
        );
      }

      const newSongs = data.songs || [];

      // Do not assign the song payload directly to the Video document.
      const videoUpdates = { ...data };
      delete videoUpdates.songs;

      Object.assign(video, videoUpdates);

      if (newSongs.length) {
        const createdSongs = await Song.create(
          categorySongData(newSongs, video.category),
          { session }
        );

        video.songs.push(
          ...createdSongs.map((song) => song._id)
        );
      }

      await video.save({ session });
    });
  } finally {
    await session.endSession();
  }

  return populateVideo(
    Video.findById(videoId),
    true
  );
};

// DELETE VIDEO

export const deleteVideo = async (videoId) => {
  const video = await Video.findById(videoId);

  if (!video) {
    throw new ApiError(404, "Video not found");
  }

  // Keep the associated Song documents.
  // Deleting the video only removes this association.
  await video.deleteOne();

  return true;
};