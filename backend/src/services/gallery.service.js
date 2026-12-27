
import Gallery from "../models/Gallery.model.js";
import ApiError from "../utils/ApiError.js";

import {
    uploadMediaFile,
    deleteMediaFile,
} from "./media.service.js";

export const getPublicGallery = async () => {
    return Gallery.find({ isPublished: true })
        .sort({ createdAt: -1 })
        .lean();
};

export const getAdminGallery = async () => {
    return Gallery.find()
        .sort({ createdAt: -1 })
        .lean();
};

export const addGalleryImage = async (file, userId) => {
    if (!file) {
        throw new ApiError(400, "Please select an image");
    }

    const uploaded = await uploadMediaFile(
        file,
        "image",
        userId,
        { purpose: "gallery" }
    );

    try {
        const galleryImage = await Gallery.create({
            imageFileId: uploaded.fileId,
            isPublished: false,
        });

        return galleryImage;
    } catch (error) {
        // Clean up the uploaded file if the Gallery record fails.
        await deleteMediaFile(uploaded.fileId).catch(() => { });
        throw error;
    }
};

export const replaceGalleryImage = async (galleryId, file, userId) => {
    if (!file) {
        throw new ApiError(400, "Please select a replacement image");
    }

    const galleryImage = await Gallery.findById(galleryId);

    if (!galleryImage) {
        throw new ApiError(404, "Gallery image not found");
    }

    const uploaded = await uploadMediaFile(
        file,
        "image",
        galleryImage._id,
        { purpose: "gallery" }
    );

    const oldImageFileId = galleryImage.imageFileId;

    try {
        galleryImage.imageFileId = uploaded.fileId;
        await galleryImage.save();
    } catch (error) {
        await deleteMediaFile(uploaded.fileId).catch(() => { });
        throw error;
    }

    // The old file is no longer referenced by Gallery.
    await deleteMediaFile(oldImageFileId).catch(() => { });

    return galleryImage;
};

export const updateGalleryPublishStatus = async (
    galleryId,
    isPublished
) => {
    const galleryImage = await Gallery.findByIdAndUpdate(
        galleryId,
        { isPublished },
        { new: true, runValidators: true }
    );

    if (!galleryImage) {
        throw new ApiError(404, "Gallery image not found");
    }

    return galleryImage;
};

export const removeGalleryImage = async (galleryId) => {
    const galleryImage = await Gallery.findById(galleryId);

    if (!galleryImage) {
        throw new ApiError(404, "Gallery image not found");
    }

    const imageFileId = galleryImage.imageFileId;

    await Gallery.deleteOne({ _id: galleryImage._id });

    // Delete the GridFS image after removing its Gallery reference.
    await deleteMediaFile(imageFileId);

    return true;
};
