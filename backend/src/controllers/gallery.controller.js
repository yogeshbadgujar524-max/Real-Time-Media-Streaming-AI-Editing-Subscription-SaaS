
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";

import {
  getPublicGallery,
  getAdminGallery,
  addGalleryImage,
  replaceGalleryImage,
  updateGalleryPublishStatus,
  removeGalleryImage,
} from "../services/gallery.service.js";

export const getPublicImages = asyncHandler(async (req, res) => {
  const images = await getPublicGallery();

  res.status(200).json(
    new ApiResponse(200, "Gallery images fetched successfully", {
      images,
    })
  );
});

export const getAdminImages = asyncHandler(async (req, res) => {
  const images = await getAdminGallery();

  res.status(200).json(
    new ApiResponse(200, "Gallery images fetched successfully", {
      images,
    })
  );
});

export const uploadGalleryImage = asyncHandler(async (req, res) => {
  const image = await addGalleryImage(req.file, req.user._id);

  res.status(201).json(
    new ApiResponse(201, "Gallery image uploaded successfully", {
      image,
    })
  );
});

export const editGalleryImage = asyncHandler(async (req, res) => {
  const image = await replaceGalleryImage(
    req.params.id,
    req.file,
    req.user._id
  );

  res.status(200).json(
    new ApiResponse(200, "Gallery image updated successfully", {
      image,
    })
  );
});

export const publishGalleryImage = asyncHandler(async (req, res) => {
  const { isPublished } = req.body;

  if (typeof isPublished !== "boolean") {
    throw new ApiError(400, "isPublished must be true or false");
  }

  const image = await updateGalleryPublishStatus(
    req.params.id,
    isPublished
  );

  res.status(200).json(
    new ApiResponse(
      200,
      isPublished
        ? "Gallery image published successfully"
        : "Gallery image unpublished successfully",
      { image }
    )
  );
});

export const deleteGalleryImage = asyncHandler(async (req, res) => {
  await removeGalleryImage(req.params.id);

  res.status(200).json(
    new ApiResponse(200, "Gallery image deleted successfully", null)
  );
});
