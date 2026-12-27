
"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  FiImage,
  FiUpload,
  FiRefreshCw,
  FiTrash2,
  FiEye,
  FiEyeOff,
  FiLoader,
  FiPlus,
  FiCheckCircle,
  FiAlertCircle,
} from "react-icons/fi";
import toast from "react-hot-toast";

import galleryApi, {
  getGalleryImageUrl,
} from "@/services/galleryApi";

export default function AdminGalleryPage() {
  const [images, setImages] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const loadImages = useCallback(async () => {
    try {
      setLoading(true);

      const result = await galleryApi.getAdminImages();
      setImages(result);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to load gallery images"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadImages();
  }, [loadImages]);

  const handleUpload = async (event) => {
    event.preventDefault();

    if (!selectedFile) {
      toast.error("Please select an image");
      return;
    }

    try {
      setUploading(true);

      await galleryApi.uploadImage(selectedFile);

      toast.success("Image uploaded successfully");
      setSelectedFile(null);

      event.target.reset();

      await loadImages();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Image upload failed"
      );
    } finally {
      setUploading(false);
    }
  };

  const handleReplace = async (id, file) => {
    if (!file) return;

    try {
      setBusyId(id);

      await galleryApi.replaceImage(id, file);

      toast.success("Image replaced successfully");
      await loadImages();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to replace image"
      );
    } finally {
      setBusyId(null);
    }
  };

  const handlePublishToggle = async (image) => {
    try {
      setBusyId(image._id);

      await galleryApi.updatePublishStatus(
        image._id,
        !image.isPublished
      );

      toast.success(
        image.isPublished
          ? "Image unpublished"
          : "Image published successfully"
      );

      await loadImages();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to update image status"
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (image) => {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this image?"
    );

    if (!confirmed) return;

    try {
      setBusyId(image._id);

      await galleryApi.deleteImage(image._id);

      setImages((previous) =>
        previous.filter((item) => item._id !== image._id)
      );

      toast.success("Image deleted successfully");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to delete image"
      );
    } finally {
      setBusyId(null);
    }
  };

  const publishedCount = images.filter(
    (image) => image.isPublished
  ).length;

  const unpublishedCount = images.length - publishedCount;

  return (
    <div className="min-h-screen bg-[#f8faf9] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-emerald-700">
              <FiImage />
              Media Management
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-gray-900">
              Gallery
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Manage the images displayed on your public gallery.
            </p>
          </div>

          <button
            type="button"
            onClick={loadImages}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:opacity-50"
          >
            <FiRefreshCw
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">Total Images</p>
              <FiImage className="text-xl text-emerald-700" />
            </div>
            <p className="mt-3 text-3xl font-bold text-gray-900">
              {images.length}
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">Published</p>
              <FiCheckCircle className="text-xl text-emerald-600" />
            </div>
            <p className="mt-3 text-3xl font-bold text-emerald-700">
              {publishedCount}
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">Unpublished</p>
              <FiAlertCircle className="text-xl text-amber-500" />
            </div>
            <p className="mt-3 text-3xl font-bold text-amber-600">
              {unpublishedCount}
            </p>
          </div>
        </div>

        {/* Upload */}
        <div className="mb-10 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-5">
            <h2 className="text-lg font-bold text-gray-900">
              Add New Image
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Select an image to add it to your gallery.
              Newly uploaded images remain unpublished until you publish them.
            </p>
          </div>

          <form
            onSubmit={handleUpload}
            className="flex flex-col gap-4 sm:flex-row sm:items-end"
          >
            <div className="flex-1">
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Choose Image
              </label>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={(event) =>
                  setSelectedFile(event.target.files?.[0] || null)
                }
                className="block w-full cursor-pointer rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-600 file:mr-4 file:cursor-pointer file:border-0 file:bg-emerald-50 file:px-5 file:py-3 file:font-semibold file:text-emerald-800 hover:file:bg-emerald-100"
              />

              {selectedFile && (
                <p className="mt-2 text-xs text-gray-500">
                  Selected: {selectedFile.name}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={!selectedFile || uploading}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-emerald-800 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {uploading ? (
                <>
                  <FiLoader className="animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <FiPlus />
                  Add Image
                </>
              )}
            </button>
          </form>
        </div>

        {/* Gallery Images */}
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              All Images
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Manage your uploaded gallery images.
            </p>
          </div>

          <span className="rounded-full bg-gray-100 px-3 py-1 text-sm font-semibold text-gray-600">
            {images.length} images
          </span>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <FiLoader className="animate-spin text-3xl text-emerald-700" />
          </div>
        ) : images.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-20 text-center">
            <FiImage className="mx-auto text-4xl text-gray-300" />
            <h3 className="mt-4 font-semibold text-gray-800">
              No gallery images yet
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              Upload your first image using the form above.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {images.map((image, index) => (
              <motion.div
                key={image._id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(index * 0.04, 0.25) }}
                className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
                  <img
                    src={getGalleryImageUrl(image.imageFileId)}
                    alt="Gallery"
                    className="h-full w-full object-cover transition duration-500 hover:scale-105"
                  />

                  <div className="absolute left-3 top-3">
                    {image.isPublished ? (
                      <span className="rounded-full bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white shadow">
                        Published
                      </span>
                    ) : (
                      <span className="rounded-full bg-amber-500 px-3 py-1.5 text-xs font-semibold text-white shadow">
                        Unpublished
                      </span>
                    )}
                  </div>

                  {busyId === image._id && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                      <FiLoader className="animate-spin text-3xl text-white" />
                    </div>
                  )}
                </div>

                <div className="space-y-3 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-400">
                      Added{" "}
                      {image.createdAt
                        ? new Date(image.createdAt).toLocaleDateString()
                        : "Recently"}
                    </span>

                    <span className="text-xs font-medium text-gray-400">
                      Gallery image
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handlePublishToggle(image)}
                    disabled={busyId === image._id}
                    className={`flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition disabled:opacity-50 ${
                      image.isPublished
                        ? "bg-amber-50 text-amber-700 hover:bg-amber-100"
                        : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                    }`}
                  >
                    {image.isPublished ? (
                      <>
                        <FiEyeOff />
                        Unpublish Image
                      </>
                    ) : (
                      <>
                        <FiEye />
                        Publish Image
                      </>
                    )}
                  </button>

                  <div className="grid grid-cols-2 gap-2">
                    <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50">
                      <FiRefreshCw />
                      Replace
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        className="hidden"
                        disabled={busyId === image._id}
                        onChange={(event) => {
                          const file = event.target.files?.[0];
                          if (file) handleReplace(image._id, file);
                          event.target.value = "";
                        }}
                      />
                    </label>

                    <button
                      type="button"
                      onClick={() => handleDelete(image)}
                      disabled={busyId === image._id}
                      className="flex items-center justify-center gap-2 rounded-xl border border-red-100 px-3 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                    >
                      <FiTrash2 />
                      Delete
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
