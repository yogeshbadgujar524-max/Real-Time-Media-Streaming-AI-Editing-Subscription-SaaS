import Video from "../models/Video.model.js";
import Category from "../models/Category.model.js";

import ApiError from "../utils/ApiError.js";

export const createVideo = async (data) => {
  const category = await Category.findById(data.category);

  if (!category) {
    throw new ApiError(404, "Category not found");
  }

  return Video.create(data);
};


export const getVideos = async (query) => {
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
    const categoryDoc = await Category.findOne({
      slug: category,
      isPublished: true,
    }).select("_id");

    if (!categoryDoc) {
      throw new ApiError(404, "Category not found");
    }

    filter.category = categoryDoc._id;
  }

  const skip = (page - 1) * limit;

  const [videos, total] = await Promise.all([
    Video.find(filter)
      .populate("category", "name slug")
      .select("-__v")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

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


export const getFeaturedVideos = async () => {
  return Video.find({
    isPublished: true,
    isFeatured: true,
  })
    .populate("category", "name slug")
    .sort({ createdAt: -1 })
    .limit(8)
    .lean();
};

export const getVideoById = async (videoId) => {
  const video = await Video.findOne({
    _id: videoId,
    isPublished: true,
  })
    .populate("category", "name slug")
    .lean();

  if (!video) {
    throw new ApiError(404, "Video not found");
  }

  return video;
};

export const updateVideo = async (videoId, data) => {
  const video = await Video.findById(videoId);

  if (!video) {
    throw new ApiError(404, "Video not found");
  }

  if (data.category) {
    const category = await Category.findById(data.category);

    if (!category) {
      throw new ApiError(404, "Category not found");
    }
  }

  const updatedData = {
    ...video.toObject(),
    ...data,
  };

  if (!updatedData.videoFileId && !updatedData.youtubeUrl) {
    throw new ApiError(
      400,
      "Video must have a video file or YouTube URL"
    );
  }

  Object.assign(video, data);

  await video.save();

  return video;
};

export const deleteVideo = async (videoId) => {
  const video = await Video.findById(videoId);

  if (!video) {
    throw new ApiError(404, "Video not found");
  }

  await video.deleteOne();

  return true;
};