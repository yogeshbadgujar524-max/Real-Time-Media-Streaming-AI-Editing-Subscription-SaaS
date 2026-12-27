
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";

import {
  getAllCategories,
  createCategory,
  getCategoryById,
  updateCategory,
  updateCategoryStatus,
  deleteCategory,
} from "../services/adminCategory.service.js";

export const listCategories = asyncHandler(async (req, res) => {
  const result = await getAllCategories(req.query);

  res.status(200).json(
    new ApiResponse(200, "Categories fetched successfully", result)
  );
});

export const addCategory = asyncHandler(async (req, res) => {
  const category = await createCategory(req.body);

  res.status(201).json(
    new ApiResponse(201, "Category created successfully", category)
  );
});

export const categoryDetails = asyncHandler(async (req, res) => {
  const category = await getCategoryById(req.params.id);

  res.status(200).json(
    new ApiResponse(200, "Category fetched successfully", category)
  );
});

export const editCategory = asyncHandler(async (req, res) => {
  const category = await updateCategory(req.params.id, req.body);

  res.status(200).json(
    new ApiResponse(200, "Category updated successfully", category)
  );
});

export const changeCategoryStatus = asyncHandler(async (req, res) => {
  const category = await updateCategoryStatus(
    req.params.id,
    req.body.isPublished
  );

  res.status(200).json(
    new ApiResponse(200, "Category status updated successfully", category)
  );
});

export const removeCategory = asyncHandler(async (req, res) => {
  await deleteCategory(req.params.id);

  res.status(200).json(
    new ApiResponse(200, "Category deleted successfully", null)
  );
});
