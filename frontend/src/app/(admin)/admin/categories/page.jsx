
"use client";

// export const instant = false;

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  FiPlus,
  FiSearch,
  FiEdit2,
  FiTrash2,
  FiEye,
  FiEyeOff,
  FiRefreshCw,
  FiX,
  FiImage,
  FiGrid,
  FiCheckCircle,
  FiAlertCircle,
  FiChevronLeft,
  FiChevronRight,
  FiLayers,
  FiSave,
} from "react-icons/fi";
import api from "@/lib/axios";
import Link from "next/link";
import { FaArrowAltCircleLeft } from "react-icons/fa";
import SongFormModal from "@/components/admin/songs/SongFormModal";

const ENDPOINT = "/admin/categories";
const PAGE_SIZE = 10;

const emptyForm = {
  name: "",
  description: "",
  displayOrder: 0,
  imageFileId: "",
};

function getPayload(response) {
  return response?.data?.data ?? {};
}

function getMediaUrl(fileId) {
  if (!fileId) return "";

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
  const origin = apiUrl.replace(/\/api\/?$/, "").replace(/\/$/, "");

  return `${origin}/api/media/${fileId}`;
}

function CategoryImage({ category }) {
  const [failed, setFailed] = useState(false);

  const imageUrl = getMediaUrl(category.imageFileId);

  if (!imageUrl || failed) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-amber-50 to-orange-100 text-amber-700">
        <FiImage className="text-3xl" />
      </div>
    );
  }

  return (
    <img
      src={imageUrl}
      alt={category.name}
      className="h-full w-full object-cover"
      onError={() => setFailed(true)}
    />
  );
}

function StatusBadge({ published }) {
  return published ? (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
      <FiCheckCircle />
      Published
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
      <FiEyeOff />
      Draft
    </span>
  );
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    total: 0,
  });

  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionId, setActionId] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [songModalOpen, setSongModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);

  const openCategorySongModal = (category) => {
    setSelectedCategory(category);
    setSongModalOpen(true);
  };

  const closeCategorySongModal = () => {
    setSongModalOpen(false);
    setSelectedCategory(null);
  };

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get(ENDPOINT, {
        params: {
          page,
          limit: PAGE_SIZE,
          search: search || undefined,
        },
      });

      const result = getPayload(response);

      setCategories(result.categories ?? []);

      const meta = result.pagination ?? {};

      setPagination({
        currentPage: Number(meta.currentPage ?? page),
        totalPages: Math.max(1, Number(meta.totalPages ?? 1)),
        total: Number(meta.total ?? result.categories?.length ?? 0),
      });
    } catch (err) {
      setError(
        err?.response?.data?.message ||
        "Could not load categories. Check your admin permissions and API."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const openCreateModal = () => {
    setSelectedImage(null);
    setEditingCategory(null);
    setForm(emptyForm);
    setError("");
    setModalOpen(true);
  };


  useEffect(() => {
    if (!selectedImage) {
      setImagePreview("");
      return;
    }

    const preview = URL.createObjectURL(selectedImage);
    setImagePreview(preview);

    return () => URL.revokeObjectURL(preview);
  }, [selectedImage]);

  const openEditModal = (category) => {
    setSelectedImage(null);
    setEditingCategory(category);

    setForm({
      name: category.name || "",
      description: category.description || "",
      displayOrder: category.displayOrder ?? 0,
      imageFileId: category.imageFileId || "",
    });

    setError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setSelectedImage(null);

    setModalOpen(false);
    setEditingCategory(null);
    setForm(emptyForm);
  };

  const updateField = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");

    if (form.name.trim().length < 2) {
      setError("Category name must contain at least 2 characters.");
      return;
    }

    if (!form.description.trim()) {
      setError("Please enter a category description.");
      return;
    }

    if (form.description.trim().length > 500) {
      setError("Description cannot exceed 500 characters.");
      return;
    }

    const displayOrder = Number(form.displayOrder);

    if (!Number.isInteger(displayOrder) || displayOrder < 0) {
      setError("Display order must be a non-negative whole number.");
      return;
    }

    setSaving(true);



    let imageFileId = form.imageFileId || null;

    if (selectedImage) {
      const uploadData = new FormData();
      uploadData.append("file", selectedImage);

      const uploadResponse = await api.post(
        "/media/upload/image",
        uploadData
      );

      console.log("Image upload response:", uploadResponse.data);

      imageFileId =
        uploadResponse?.data?.data?.media?.fileId ??
        uploadResponse?.data?.data?.fileId;

      if (!imageFileId) {
        throw new Error(
          "Image upload succeeded but the server did not return a file ID."
        );
      }
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      displayOrder,
      imageFileId,
    };

    try {
      let imageFileId = form.imageFileId || null;

      if (selectedImage) {
        const uploadData = new FormData();
        uploadData.append("file", selectedImage);

        const uploadResponse = await api.post(
          "/media/upload/image",
          uploadData
        );

        imageFileId =
          uploadResponse?.data?.data?.media?.fileId ??
          uploadResponse?.data?.data?.fileId;

        if (!imageFileId) {
          throw new Error("Image upload did not return a file ID.");
        }
      }

      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        displayOrder,
        imageFileId,
      };

      if (editingCategory) {
        await api.patch(
          `${ENDPOINT}/${editingCategory._id}`,
          payload
        );

        setNotice("Category updated successfully.");
      } else {
        await api.post(ENDPOINT, payload);

        setNotice("Category created successfully.");
      }

      closeModal();
      await fetchCategories();

    } catch (err) {
      setError(
        err?.response?.data?.message ||
        err.message ||
        "Unable to save category."
      );
    } finally {
      setSaving(false);
    }


  };

  const handleStatusChange = async (category) => {
    const nextStatus = !category.isPublished;

    const confirmed = window.confirm(
      nextStatus
        ? `Publish "${category.name}"?`
        : `Unpublish "${category.name}"?`
    );

    if (!confirmed) return;

    setActionId(category._id);
    setError("");
    setNotice("");

    try {
      await api.patch(`${ENDPOINT}/${category._id}/status`, {
        isPublished: nextStatus,
      });

      setCategories((current) =>
        current.map((item) =>
          item._id === category._id
            ? { ...item, isPublished: nextStatus }
            : item
        )
      );

      setNotice(
        nextStatus
          ? "Category published successfully."
          : "Category unpublished successfully."
      );
    } catch (err) {
      setError(
        err?.response?.data?.message ||
        "Unable to update category status."
      );
    } finally {
      setActionId(null);
    }
  };

  const handleDelete = async (category) => {
    const confirmed = window.confirm(
      `Delete "${category.name}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    setActionId(category._id);
    setError("");
    setNotice("");

    try {
      await api.delete(`${ENDPOINT}/${category._id}`);

      setNotice("Category deleted successfully.");

      if (categories.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        await fetchCategories();
      }
    } catch (err) {
      setError(
        err?.response?.data?.message ||
        "Unable to delete category. It may contain songs or videos."
      );
    } finally {
      setActionId(null);
    }
  };

  const publishedCount = categories.filter(
    (category) => category.isPublished
  ).length;

  const draftCount = categories.length - publishedCount;

  return (
    <>
      <div className="min-h-screen bg-[#f8f7f5] px-4 py-6 text-gray-900 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">

          <Link href="/admin">
            <div className="flex gap-2 ">
              <FaArrowAltCircleLeft size={18} />
              <h4>Back</h4>
            </div>
          </Link>

          {/* Page heading */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center m-5"
          >
            <div>
              <p className="mb-2 text-sm font-semibold text-amber-700">
                Administration / Categories
              </p>

              <h1 className="text-3xl font-bold tracking-tight">
                Category Management
              </h1>

              <p className="mt-2 text-sm text-gray-500">
                Create and organize wedding categories for your platform.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={fetchCategories}
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold shadow-sm hover:bg-gray-50 disabled:opacity-50"
              >
                <FiRefreshCw className={loading ? "animate-spin" : ""} />
                Refresh
              </button>

              <button
                onClick={openCreateModal}
                className="inline-flex items-center gap-2 rounded-xl bg-gray-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-700"
              >
                <FiPlus />
                Add category
              </button>
            </div>
          </motion.div>

          {/* Notifications */}
          <AnimatePresence>
            {notice && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mb-5 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
              >
                <span className="flex items-center gap-2">
                  <FiCheckCircle />
                  {notice}
                </span>
                <button onClick={() => setNotice("")}>
                  <FiX />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {error && !modalOpen && (
            <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <FiAlertCircle className="mt-0.5 shrink-0" />
              <span className="flex-1">{error}</span>
              <button onClick={() => setError("")}>
                <FiX />
              </button>
            </div>
          )}


          {/* Summary */}
          <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <SummaryCard
              title="Total categories"
              value={pagination.total}
              icon={<FiGrid />}
              description="Matching your current search"
            />

            <SummaryCard
              title="Published on this page"
              value={publishedCount}
              icon={<FiCheckCircle />}
              description="Visible to website visitors"
            />

            <SummaryCard
              title="Drafts on this page"
              value={draftCount}
              icon={<FiEyeOff />}
              description="Not publicly visible"
            />
          </div>

          {/* Search */}
          <div className="mb-6 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
            <form
              onSubmit={(event) => {
                event.preventDefault();
                setPage(1);
                setSearch(searchInput.trim());
              }}
              className="flex flex-col gap-3 sm:flex-row"
            >
              <div className="relative flex-1">
                <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

                <input
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder="Search categories by name or slug..."
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-amber-500 focus:bg-white"
                />
              </div>

              <button
                type="submit"
                className="rounded-xl bg-gray-900 px-6 py-3 text-sm font-semibold text-white hover:bg-amber-700"
              >
                Search
              </button>

              <button
                type="button"
                onClick={() => {
                  setSearchInput("");
                  setSearch("");
                  setPage(1);
                }}
                className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
              >
                Clear
              </button>
            </form>
          </div>

          {/* Category grid */}
          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="overflow-hidden rounded-2xl border border-gray-100 bg-white"
                >
                  <div className="h-44 animate-pulse bg-gray-100" />
                  <div className="space-y-3 p-5">
                    <div className="h-5 w-2/3 animate-pulse rounded bg-gray-100" />
                    <div className="h-4 w-full animate-pulse rounded bg-gray-100" />
                    <div className="h-4 w-1/2 animate-pulse rounded bg-gray-100" />
                  </div>
                </div>
              ))}
            </div>
          ) : categories.length === 0 ? (
            <div className="rounded-2xl border border-gray-100 bg-white px-5 py-20 text-center shadow-sm">
              <FiLayers className="mx-auto mb-4 text-4xl text-gray-300" />
              <h3 className="text-lg font-bold">No categories found</h3>
              <p className="mt-2 text-sm text-gray-500">
                Create a category or try another search.
              </p>

              <button
                onClick={openCreateModal}
                className="mt-5 rounded-xl bg-gray-900 px-5 py-3 text-sm font-semibold text-white hover:bg-amber-700"
              >
                Create your first category
              </button>
            </div>
          ) : (
            <motion.div
              layout
              className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3"
            >
              {categories.map((category, index) => (
                <motion.article
                  layout
                  key={category._id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.04 }}
                  className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="relative h-48 overflow-hidden bg-amber-50">
                    <CategoryImage category={category} />

                    <div className="absolute left-3 top-3">
                      <StatusBadge published={category.isPublished} />
                    </div>

                    {/* <div className="absolute right-3 top-3 rounded-lg bg-black/60 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur">
                      Order: {category.displayOrder ?? 0}
                    </div> */}
                  </div>

                  <div className="p-5">
                    <div className="mb-2 flex items-start justify-between gap-3">
                      <div>
                        <h2 className="text-lg font-bold">
                          {category.name}
                        </h2>

                        <p className="mt-1 text-xs text-gray-400">
                          /{category.slug}
                        </p>
                      </div>
                    </div>

                    <p className="mt-3 min-h-12 text-sm leading-6 text-gray-500">
                      {category.description}
                    </p>

                    <div className="mt-5 flex flex-wrap gap-2 border-t border-gray-100 pt-4">
                      <button
                        onClick={() => openEditModal(category)}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-gray-200 px-3 py-2.5 text-xs font-semibold text-gray-700 transition hover:border-amber-300 hover:bg-amber-50 hover:text-amber-800"
                      >
                        <FiEdit2 />
                        Edit
                      </button>

                      <button
                        onClick={() => handleStatusChange(category)}
                        disabled={actionId === category._id}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-gray-200 px-3 py-2.5 text-xs font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
                      >
                        {category.isPublished ? <FiEyeOff /> : <FiEye />}
                        {category.isPublished ? "Unpublish" : "Publish"}
                      </button>

                      <button
                        onClick={() => handleDelete(category)}
                        disabled={actionId === category._id}
                        title="Delete category"
                        className="rounded-lg border border-red-100 px-3 py-2.5 text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                      >
                        <FiTrash2 />
                      </button>

                      <button
                        type="button"
                        onClick={() => openCategorySongModal(category)}
                        className="rounded-xl bg-amber-100 px-4 py-2 text-sm font-semibold text-amber-800 transition hover:bg-amber-200"
                      >
                        Add Song
                      </button>
                    </div>
                  </div>
                </motion.article>
              ))}
            </motion.div>
          )}

          {/* Pagination */}
          {!loading && categories.length > 0 && (
            <div className="mt-7 flex flex-col justify-between gap-3 rounded-2xl border border-gray-100 bg-white px-5 py-4 sm:flex-row sm:items-center">
              <p className="text-sm text-gray-500">
                Page {pagination.currentPage} of {pagination.totalPages}
                <span className="ml-2 text-gray-400">
                  ({pagination.total} categories)
                </span>
              </p>

              <div className="flex items-center gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  className="rounded-lg border border-gray-200 p-2.5 hover:bg-gray-50 disabled:opacity-40"
                  aria-label="Previous page"
                >
                  <FiChevronLeft />
                </button>

                <span className="min-w-10 text-center text-sm font-semibold">
                  {pagination.currentPage}
                </span>

                <button
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((current) => current + 1)}
                  className="rounded-lg border border-gray-200 p-2.5 hover:bg-gray-50 disabled:opacity-40"
                  aria-label="Next page"
                >
                  <FiChevronRight />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Create / Edit modal */}
        <AnimatePresence>
          {modalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.97 }}
                className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8"
              >
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
                      Category settings
                    </p>

                    <h2 className="mt-1 text-2xl font-bold">
                      {editingCategory ? "Edit category" : "Create category"}
                    </h2>
                  </div>

                  <button
                    onClick={closeModal}
                    disabled={saving}
                    className="rounded-full p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
                    aria-label="Close"
                  >
                    <FiX />
                  </button>
                </div>

                {error && (
                  <div className="mb-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    <FiAlertCircle className="mt-0.5 shrink-0" />
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label className="mb-2 block text-sm font-semibold">
                      Category name *
                    </label>

                    <input
                      required
                      minLength={2}
                      maxLength={60}
                      value={form.name}
                      onChange={(event) =>
                        updateField("name", event.target.value)
                      }
                      placeholder="Example: Haldi Ceremony"
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-amber-500"
                    />

                    <p className="mt-1 text-xs text-gray-400">
                      A URL slug will be generated automatically by your backend.
                    </p>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold">
                      Description *
                    </label>

                    <textarea
                      required
                      rows={4}
                      maxLength={500}
                      value={form.description}
                      onChange={(event) =>
                        updateField("description", event.target.value)
                      }
                      placeholder="Describe this wedding category..."
                      className="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-amber-500"
                    />

                    <p className="mt-1 text-right text-xs text-gray-400">
                      {form.description.length}/500
                    </p>
                  </div>

                  {/* <div>
                    <label className="mb-2 block text-sm font-semibold">
                      Display order
                    </label>

                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={form.displayOrder}
                      onChange={(event) =>
                        updateField("displayOrder", event.target.value)
                      }
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-amber-500"
                    />

                    <p className="mt-1 text-xs text-gray-400">
                      Lower numbers appear first in category listings.
                    </p>
                  </div> */}

                  {/* Category thumbnail - available for create and edit */}
                  <div>
                    <label className="mb-2 block text-sm font-semibold">
                      Category thumbnail
                    </label>

                    <div className="overflow-hidden rounded-xl border border-gray-200 bg-gray-50">
                      <div className="h-44">
                        {imagePreview ? (
                          <img
                            src={imagePreview}
                            alt="Selected category thumbnail"
                            className="h-full w-full object-cover"
                          />
                        ) : form.imageFileId ? (
                          <CategoryImage
                            category={{
                              name: form.name || "Category",
                              imageFileId: form.imageFileId,
                            }}
                          />
                        ) : (
                          <div className="flex h-full flex-col items-center justify-center text-gray-400">
                            <FiImage className="mb-2 text-4xl" />
                            <span className="text-sm">No thumbnail selected</span>
                          </div>
                        )}
                      </div>

                      <div className="p-4">
                        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-amber-400 bg-amber-50 px-4 py-4 text-sm font-semibold text-amber-800 hover:bg-amber-100">
                          <FiImage />
                          {selectedImage ? "Choose another image" : "Choose thumbnail image"}

                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif"
                            className="hidden"
                            onChange={(event) => {
                              const file = event.target.files?.[0];
                              if (!file) return;

                              const allowedTypes = [
                                "image/jpeg",
                                "image/png",
                                "image/webp",
                                "image/gif",
                              ];

                              if (!allowedTypes.includes(file.type)) {
                                setError("Please select a JPG, PNG, WEBP, or GIF image.");
                                event.target.value = "";
                                return;
                              }

                              setError("");
                              setSelectedImage(file);
                            }}
                          />
                        </label>

                        {selectedImage && (
                          <button
                            type="button"
                            onClick={() => setSelectedImage(null)}
                            className="mt-3 text-xs font-semibold text-red-600"
                          >
                            Remove selected image
                          </button>
                        )}

                        <p className="mt-2 text-xs text-gray-500">
                          Supported formats: JPG, PNG, WEBP and GIF.
                        </p>
                      </div>
                    </div>
                  </div>




                  <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      onClick={closeModal}
                      disabled={saving}
                      className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-gray-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <FiSave />
                      {saving
                        ? "Saving..."
                        : editingCategory
                          ? "Save changes"
                          : "Create category"}
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>

      <SongFormModal
        open={songModalOpen}
        onClose={closeCategorySongModal}
        onSaved={async () => {
          toast.success("Category song saved.");
        }}
        mode="category"
        categoryId={selectedCategory?._id}
      />
    </>
  );
}


function SummaryCard({ title, value, icon, description }) {
  return (
    <motion.div
      whileHover={{ y: -3 }}
      className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
    >
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">{title}</p>

        <span className="rounded-xl bg-amber-50 p-3 text-lg text-amber-700">
          {icon}
        </span>
      </div>

      <p className="text-3xl font-bold tracking-tight">{value}</p>
      <p className="mt-2 text-xs text-gray-400">{description}</p>
    </motion.div>
  );
}
