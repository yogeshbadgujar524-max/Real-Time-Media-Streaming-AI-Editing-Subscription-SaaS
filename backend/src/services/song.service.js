import Song from "../models/Song.model.js";
import Category from "../models/Category.model.js";

import ApiError from "../utils/ApiError.js";

import User from "../models/User.model.js";
import { createNotification } from "./notification.service.js";

import { deleteMediaFile } from "./media.service.js";


const notifyUsersAboutNewSong = async (song) => {
  const users = await User.find({
    role: "user",
    isBlocked: false,
  }).select("_id");

  await Promise.allSettled(
    users.map((user) =>
      createNotification({
        userId: user._id,
        title: "New song released",
        message: `${song.title} by ${song.artist} is now available.`,
        type: "new_content",
        link: `/songs/${song._id}`,
      })
    )
  );
};

const cleanupUnusedMedia = async (fileIds) => {
  const uniqueIds = [
    ...new Set(
      fileIds
        .filter(Boolean)
        .map((id) => id.toString())
    ),
  ];

  await Promise.allSettled(
    uniqueIds.map((id) => deleteMediaFile(id))
  );
};


const saveNewSong = async (data) => {
  if (data.category) {
    const category = await Category.findById(data.category);

    if (!category) {
      throw new ApiError(404, "Category not found");
    }
  }

  const song = await Song.create(data);

  if (song.isPublished) {
    await notifyUsersAboutNewSong(song);
  }

  return song;
};

export const createCategorySong = async (data) => {
  const category = await Category.findById(data.category);

  if (!category) {
    throw new ApiError(404, "Category not found");
  }

  return saveNewSong({
    ...data,
    songType: "category",
    accessType: "free",
  });
};

export const createStandaloneSong = async (data) => {
  return saveNewSong({
    ...data,
    songType: "library",
    category: null,
  });
};

// Backward compatibility for existing code.
// New frontend forms should use the separate functions.
export const createSong = async (data) => {
  return data.category
    ? createCategorySong(data)
    : createStandaloneSong(data);
};


export const getSongs = async (query) => {
  const {
    page = 1,
    limit = 12,
    search,
    category,
    accessType,
    featured,
  } = query;


  const filter = {
    isPublished: true,
  };

  if (category) {
    const categoryDoc = await Category.findOne({
      slug: category,
      isPublished: true,
    }).select("_id");

    if (!categoryDoc) {
      throw new ApiError(404, "Category not found");
    }

    filter.songType = "category";
    filter.category = categoryDoc._id;
  } else {
    filter.songType = "library";

    if (accessType) {
      filter.accessType = accessType;
    }
  }


  const skip = (page - 1) * limit;

  const [songs, total] = await Promise.all([
    Song.find(filter)
      .populate("category", "name slug")
      .select("-__v")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Song.countDocuments(filter),
  ]);

  return {
    songs,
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

export const getFeaturedSongs = async () => {
  return Song.find({
    songType: "library",
    isPublished: true,
    isFeatured: true,
  })
    .sort({ createdAt: -1 })
    .limit(8)
    .lean();
};

export const getSongById = async (songId) => {
  const song = await Song.findOne({
    _id: songId,
    isPublished: true,
  })
    .populate("category", "name slug")
    .lean();

  if (!song) {
    throw new ApiError(404, "Song not found");
  }

  return song;
};

export const updateSong = async (songId, data) => {
  const song = await Song.findById(songId);

  if (!song) {
    throw new ApiError(404, "Song not found");
  }

  // Category songs cannot have Free/Premium access changes.
  if (song.category && data.accessType !== undefined) {
    throw new ApiError(
      400,
      "Category songs do not support Free/Premium access"
    );
  }

  const wasPublished = song.isPublished;

  const previousAudio = song.audioFileId?.toString();
  const previousCover = song.coverFileId?.toString();

  Object.assign(song, data);

  await song.save();

  if (!wasPublished && song.isPublished) {
    await notifyUsersAboutNewSong(song);
  }

  const replacedMedia = [
    previousAudio !== song.audioFileId?.toString()
      ? previousAudio
      : null,
    previousCover !== song.coverFileId?.toString()
      ? previousCover
      : null,
  ];

  await cleanupUnusedMedia(replacedMedia);

  return song;
};


export const deleteSong = async (songId) => {
  const song = await Song.findById(songId);

  if (!song) {
    throw new ApiError(404, "Song not found");
  }

  const mediaIds = [
    song.audioFileId,
    song.coverFileId,
  ];

  await song.deleteOne();

  // Delete only media that is no longer referenced by content.
  await cleanupUnusedMedia(mediaIds);

  return true;
};


export const getAdminSongs = async ({
  page = 1,
  limit = 10,
  search = "",
}) => {
 const filter = {
  songType: "library",
};

  if (search) {
    const escapedSearch = search.replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    filter.$or = [
      { title: { $regex: escapedSearch, $options: "i" } },
      { artist: { $regex: escapedSearch, $options: "i" } },
    ];
  }

  const skip = (page - 1) * limit;

  const [songs, total] = await Promise.all([
    Song.find(filter)
      .populate("category", "name slug")
      .select("-__v")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Song.countDocuments(filter),
  ]);

  return {
    songs,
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