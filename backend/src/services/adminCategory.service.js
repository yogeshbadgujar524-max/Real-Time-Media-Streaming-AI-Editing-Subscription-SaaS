
import mongoose from "mongoose";

import Category from "../models/Category.model.js";
import Song from "../models/Song.model.js";
import Video from "../models/Video.model.js";

import ApiError from "../utils/ApiError.js";

const createSlug = (name) =>
  name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// GET ALL CATEGORIES
export const getAllCategories = async ({
  search = "",
  page = 1,
  limit = 10,
}) => {
  const currentPage = Math.max(1, Number(page) || 1);
  const pageLimit = Math.min(50, Math.max(1, Number(limit) || 10));

  const filter = {};

  if (search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), "i");

    filter.$or = [
      { name: regex },
      { slug: regex },
    ];
  }

  const [categories, total] = await Promise.all([
    Category.find(filter)
      .sort({ displayOrder: 1, createdAt: -1 })
      .skip((currentPage - 1) * pageLimit)
      .limit(pageLimit)
      .lean(),

    Category.countDocuments(filter),
  ]);

  return {
    categories,
    pagination: {
      total,
      currentPage,
      totalPages: Math.ceil(total / pageLimit),
      limit: pageLimit,
    },
  };
};

// CREATE CATEGORY
export const createCategory = async (data) => {
  const {
    name,
    description,
    displayOrder = 0,
  } = data;

  if (
    typeof name !== "string" ||
    name.trim().length < 2
  ) {
    throw new ApiError(400, "Category name must have at least 2 characters");
  }

  if (
    typeof description !== "string" ||
    !description.trim()
  ) {
    throw new ApiError(400, "Category description is required");
  }

  const slug = createSlug(name);

  if (!slug) {
    throw new ApiError(400, "Invalid category name");
  }

  const existing = await Category.findOne({ slug });

  if (existing) {
    throw new ApiError(409, "Category already exists");
  }

  const category = await Category.create({
    name: name.trim(),
    slug,
    description: description.trim(),
    displayOrder: Number(displayOrder) || 0,
    isPublished: false,
    imageFileId: data.imageFileId || null,
  });

  return category;
};

// GET SINGLE CATEGORY
export const getCategoryById = async (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid category ID");
  }

  const category = await Category.findById(id).lean();

  if (!category) {
    throw new ApiError(404, "Category not found");
  }

  return category;
};

// UPDATE CATEGORY

export const updateCategory = async (id, data) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid category ID");
  }

  const category = await Category.findById(id);

  if (!category) {
    throw new ApiError(404, "Category not found");
  }

  if (data.name !== undefined) {
    if (
      typeof data.name !== "string" ||
      data.name.trim().length < 2
    ) {
      throw new ApiError(400, "Invalid category name");
    }

    const newSlug = createSlug(data.name);

    if (!newSlug) {
      throw new ApiError(400, "Invalid category name");
    }

    const duplicate = await Category.findOne({
      slug: newSlug,
      _id: { $ne: id },
    });

    if (duplicate) {
      throw new ApiError(409, "Category slug already exists");
    }

    category.name = data.name.trim();
    category.slug = newSlug;
  }

  if (data.description !== undefined) {
    if (
      typeof data.description !== "string" ||
      !data.description.trim() ||
      data.description.length > 500
    ) {
      throw new ApiError(400, "Invalid category description");
    }

    category.description = data.description.trim();
  }

  if (data.displayOrder !== undefined) {
    const order = Number(data.displayOrder);

    if (!Number.isInteger(order) || order < 0) {
      throw new ApiError(400, "Invalid display order");
    }

    category.displayOrder = order;
  }

  // Update thumbnail
  if (data.imageFileId !== undefined) {
    const imageFileId = data.imageFileId;

    if (
      imageFileId !== null &&
      imageFileId !== "" &&
      !mongoose.Types.ObjectId.isValid(imageFileId)
    ) {
      throw new ApiError(400, "Invalid category thumbnail ID");
    }

    category.imageFileId = imageFileId || null;
  }

  return await category.save();
};


// PUBLISH / UNPUBLISH

export const updateCategoryStatus = async (id, isPublished) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid category ID");
  }

  if (typeof isPublished !== "boolean") {
    throw new ApiError(400, "isPublished must be boolean");
  }

  const category = await Category.findByIdAndUpdate(
    id,
    { $set: { isPublished } },
    { new: true, runValidators: true }
  );

  if (!category) {
    throw new ApiError(404, "Category not found");
  }

  return category;
};


// DELETE CATEGORY
export const deleteCategory = async (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid category ID");
  }

  const category = await Category.findById(id);

  if (!category) {
    throw new ApiError(404, "Category not found");
  }

  const [songCount, videoCount] = await Promise.all([
    Song.countDocuments({ category: id }),
    Video.countDocuments({ category: id }),
  ]);

  if (songCount > 0 || videoCount > 0) {
    throw new ApiError(
      409,
      "Cannot delete category because it contains songs or videos"
    );
  }

  await category.deleteOne();

  return category;
};
