import {
  createCategory,
  getAllCategories,
  getCategoryBySlug,
  updateCategory,
  deleteCategory,
} from "../services/category.service.js";

import {
  createCategorySchema,
  updateCategorySchema,
} from "../validators/category.validator.js";

import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

export const create = asyncHandler(async (req, res) => {
  const data = createCategorySchema.parse(req.body);

  const category = await createCategory(data);

  res.status(201).json(
    new ApiResponse(201, "Category created successfully", {
      category,
    })
  );
});

export const getAll = asyncHandler(async (req, res) => {
  const isAdmin = req.user?.role === "admin";

  const categories = await getAllCategories(isAdmin);

  res.status(200).json(
    new ApiResponse(200, "Categories fetched successfully", {
      categories,
    })
  );
});

export const getBySlug = asyncHandler(async (req, res) => {
  const isAdmin = req.user?.role === "admin";

  const category = await getCategoryBySlug(
    req.params.slug,
    isAdmin
  );

  res.status(200).json(
    new ApiResponse(200, "Category fetched successfully", {
      category,
    })
  );
});

export const update = asyncHandler(async (req, res) => {
  const data = updateCategorySchema.parse(req.body);

  const category = await updateCategory(
    req.params.id,
    data
  );

  res.status(200).json(
    new ApiResponse(200, "Category updated successfully", {
      category,
    })
  );
});

export const remove = asyncHandler(async (req, res) => {
  await deleteCategory(req.params.id);

  res.status(200).json(
    new ApiResponse(200, "Category deleted successfully", null)
  );
});