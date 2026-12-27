
import mongoose from "mongoose";

import Category from "../models/Category.model.js";
import Song from "../models/Song.model.js";
import Video from "../models/Video.model.js";

import ApiError from "../utils/ApiError.js";
import slugify from "../utils/slugify.js";

export const createCategory = async (data) => {
  const name = data.name.trim().toLowerCase();
  const slug = slugify(name);

  const existingCategory = await Category.findOne({
    $or: [{ name }, { slug }],
  });

  if (existingCategory) {
    throw new ApiError(409, "Category already exists");
  }

  return Category.create({
    ...data,
    name,
    slug,
    imageFileId: data.imageFileId || null,
  });
};

export const getAllCategories = async (isAdmin = false) => {
  const filter = isAdmin ? {} : { isPublished: true };

  return Category.find(filter)
    .sort({ displayOrder: 1, createdAt: -1 })
    .lean();
};

export const getCategoryBySlug = async (slug, isAdmin = false) => {
  const filter = { slug };

  if (!isAdmin) {
    filter.isPublished = true;
  }

  const category = await Category.findOne(filter).lean();

  if (!category) {
    throw new ApiError(404, "Category not found");
  }

  return category;
};

export const updateCategory = async (categoryId, data) => {
  const category = await Category.findById(categoryId);

  if (!category) {
    throw new ApiError(404, "Category not found");
  }

  // Update thumbnail
  if (data.imageFileId !== undefined) {
    if (
      data.imageFileId !== null &&
      !mongoose.Types.ObjectId.isValid(data.imageFileId)
    ) {
      throw new ApiError(400, "Invalid category thumbnail ID");
    }

    category.imageFileId = data.imageFileId || null;
  }

  // Update name and slug
  if (data.name !== undefined) {
    const name = data.name.trim().toLowerCase();
    const newSlug = slugify(name);

    const duplicate = await Category.findOne({
      slug: newSlug,
      _id: { $ne: categoryId },
    });

    if (duplicate) {
      throw new ApiError(409, "Category name already exists");
    }

    category.name = name;
    category.slug = newSlug;
  }

  if (data.description !== undefined) {
    category.description = data.description;
  }

  if (data.displayOrder !== undefined) {
    category.displayOrder = data.displayOrder;
  }

  if (data.isPublished !== undefined) {
    category.isPublished = data.isPublished;
  }

  await category.save();

  return category;
};

export const deleteCategory = async (categoryId) => {
  const category = await Category.findById(categoryId);

  if (!category) {
    throw new ApiError(404, "Category not found");
  }

  const [songsCount, videosCount] = await Promise.all([
    Song.countDocuments({ category: categoryId }),
    Video.countDocuments({ category: categoryId }),
  ]);

  if (songsCount > 0 || videosCount > 0) {
    throw new ApiError(
      409,
      "Cannot delete a category containing songs or videos"
    );
  }

  await category.deleteOne();

  return true;
};
