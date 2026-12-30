
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import api from "@/lib/axios";
import {
  FiPlus,
  FiSearch,
  FiEdit2,
  FiTrash2,
  FiUpload,
  FiVideo,
  FiImage,
  FiX,
  FiChevronLeft,
  FiChevronRight,
  FiStar,
  FiEye,
  FiEyeOff,
  FiRefreshCw,
  FiMusic,
  FiMinusCircle,
} from "react-icons/fi";

import toast from "react-hot-toast";
import Link from "next/link";
import { FaArrowAltCircleLeft } from "react-icons/fa";

// export const instant = false;

const API_ORIGIN = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

const emptyForm = {
  title: "",
  description: "",
  category: "",
  videoFileId: "",
  youtubeUrl: "",
  thumbnailFileId: "",
  accessType: "free",
  isFeatured: false,
  isPublished: false,
};

const emptySong = {
  title: "",
  artist: "",
  description: "",
  audioFileId: "",
  coverFileId: "",
  duration: 0,
  isFeatured: false,
  isPublished: false,
};

function getError(error) {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.errors?.[0]?.message ||
    error?.message ||
    "Something went wrong"
  );
}

function getPayload(response) {
  return response?.data?.data ?? response?.data ?? {};
}

function getYoutubeEmbed(url) {
  if (!url) return "";

  try {
    const parsed = new URL(url);

    if (parsed.hostname.includes("youtu.be")) {
      return `https://www.youtube.com/embed/${parsed.pathname.slice(1)}`;
    }

    if (parsed.hostname.includes("youtube.com")) {
      const id =
        parsed.searchParams.get("v") ||
        parsed.pathname.split("/").filter(Boolean).pop();

      return id ? `https://www.youtube.com/embed/${id}` : "";
    }
  } catch {
    return "";
  }

  return "";
}

function mediaUrl(id) {
  return id ? `${API_ORIGIN}/api/media/${id}` : "";
}

function StatusPill({ children, active }) {
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${active
        ? "bg-emerald-500/10 text-emerald-400"
        : "bg-zinc-700/60 text-zinc-400"
        }`}
    >
      {children}
    </span>
  );
}

export default function AdminContentPage() {
  const [videos, setVideos] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [accessFilter, setAccessFilter] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 1,
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [videoFileName, setVideoFileName] = useState("");
  const [imageFileName, setImageFileName] = useState("");

  const [previewOpen, setPreviewOpen] = useState(null);


  const [songs, setSongs] = useState([]);
  const [uploadingSongAudio, setUploadingSongAudio] = useState(false);
  const [uploadingSongCover, setUploadingSongCover] = useState(false);

  const isEditing = Boolean(editingId);


  const loadCategories = useCallback(async () => {
    try {
      const response = await api.get("/admin/categories", {
        params: { page: 1, limit: 100 },
      });

      const categoryList = response?.data?.data?.categories ?? [];

      setCategories(categoryList);
    } catch (error) {
      console.error(
        "Category loading error:",
        error?.response?.data || error
      );

      toast.error(
        error?.response?.data?.message || "Could not load categories"
      );

      setCategories([]);
    }
  }, []);



  const loadVideos = useCallback(async () => {
    setLoading(true);

    try {
      const response = await api.get("/videos/admin", {
        params: {
          page,
          limit: 10,
          search: search.trim() || undefined,
          category: categoryFilter || undefined,
          accessType: accessFilter || undefined,
        },
      });

      const payload = getPayload(response);

      setVideos(payload.videos || []);
      setPagination(
        payload.pagination || {
          total: 0,
          totalPages: 1,
        }
      );
    } catch (error) {
      toast.error(`Could not load videos: ${getError(error)}`);
      setVideos([]);
    } finally {
      setLoading(false);
    }
  }, [page, search, categoryFilter, accessFilter]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    loadVideos();
  }, [loadVideos]);

  const publishedCount = useMemo(
    () => videos.filter((video) => video.isPublished).length,
    [videos]
  );

  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setSongs([]);
    setVideoFileName("");
    setImageFileName("");
    setModalOpen(true);
  };

  const openEditModal = (video) => {
    setEditingId(video._id);

    setForm({
      title: video.title || "",
      description: video.description || "",
      category:
        typeof video.category === "object"
          ? video.category?._id
          : video.category || "",
      videoFileId: video.videoFileId || "",
      youtubeUrl: video.youtubeUrl || "",
      thumbnailFileId: video.thumbnailFileId || "",
      accessType: video.accessType || "free",
      isFeatured: Boolean(video.isFeatured),
      isPublished: Boolean(video.isPublished),
    });

    // Existing songs are displayed separately.
    // Only newly added songs are submitted during an update.
    setSongs([]);

    setVideoFileName("");
    setImageFileName("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (
      saving ||
      uploadingVideo ||
      uploadingImage ||
      uploadingSongAudio ||
      uploadingSongCover
    ) {
      return;
    }

    setModalOpen(false);
    setEditingId(null);
    setForm(emptyForm);
    setSongs([]);
  };

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const uploadFile = async (file, type) => {
    if (!file) return;

    const isVideo = type === "video";

    const allowedVideo = [
      "video/mp4",
      "video/webm",
      "video/quicktime",
    ];

    const allowedImage = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
    ];

    if (isVideo && !allowedVideo.includes(file.type)) {
      toast.error("Choose an MP4, WebM or MOV video.");
      return;
    }

    if (!isVideo && !allowedImage.includes(file.type)) {
      toast.error("Choose a JPG, PNG, WebP or GIF image.");
      return;
    }

    const setUploading = isVideo
      ? setUploadingVideo
      : setUploadingImage;

    const setFileName = isVideo
      ? setVideoFileName
      : setImageFileName;

    setUploading(true);

    try {
      const body = new FormData();
      body.append("file", file);

      const endpoint = isVideo
        ? "/media/upload/video"
        : "/media/upload/image";

      const response = await api.post(endpoint, body);

      const media = getPayload(response).media;

      if (!media?.fileId) {
        throw new Error("Upload response did not contain a media file ID");
      }

      if (isVideo) {
        updateField("videoFileId", media.fileId);
        updateField("youtubeUrl", "");
      } else {
        updateField("thumbnailFileId", media.fileId);
      }

      setFileName(file.name);
      toast.success(
        `${isVideo ? "Video" : "Thumbnail"} uploaded successfully`
      );
    } catch (error) {
      toast.error(getError(error));
    } finally {
      setUploading(false);
    }
  };


  const addSong = () => {
    setSongs((previous) => [...previous, { ...emptySong }]);
  };

  const removeSong = (index) => {
    setSongs((previous) =>
      previous.filter((_, songIndex) => songIndex !== index)
    );
  };

  const updateSong = (index, field, value) => {
    setSongs((previous) =>
      previous.map((song, songIndex) =>
        songIndex === index
          ? { ...song, [field]: value }
          : song
      )
    );
  };


  const uploadSongMedia = async (file, index, type) => {
    if (!file) return;

    const isAudio = type === "audio";

    const allowedAudio = [
      "audio/mpeg",
      "audio/mp3",
      "audio/wav",
      "audio/x-wav",
      "audio/mp4",
      "audio/x-m4a",
    ];

    const allowedImage = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
    ];

    if (isAudio && !allowedAudio.includes(file.type)) {
      toast.error("Choose a valid MP3, WAV or M4A audio file.");
      return;
    }

    if (!isAudio && !allowedImage.includes(file.type)) {
      toast.error("Choose a JPG, PNG, WebP or GIF image.");
      return;
    }

    const setUploading = isAudio
      ? setUploadingSongAudio
      : setUploadingSongCover;

    setUploading(true);

    try {
      const body = new FormData();
      body.append("file", file);

      const endpoint = isAudio
        ? "/media/upload/audio"
        : "/media/upload/image";

      const response = await api.post(endpoint, body);

      const media = getPayload(response).media;

      if (!media?.fileId) {
        throw new Error("Upload response did not contain a media file ID");
      }

      updateSong(
        index,
        isAudio ? "audioFileId" : "coverFileId",
        media.fileId
      );

      toast.success(
        isAudio
          ? "Song audio uploaded successfully"
          : "Song cover uploaded successfully"
      );
    } catch (error) {
      toast.error(getError(error));
    } finally {
      setUploading(false);
    }
  };

  const handleYoutubeChange = (value) => {
    updateField("youtubeUrl", value);

    if (value.trim()) {
      updateField("videoFileId", "");
      setVideoFileName("");
    }
  };

  const handleSave = async (event) => {
    event.preventDefault();

    if (!form.title.trim() || form.title.trim().length < 2) {
      toast.error("Title must contain at least 2 characters.");
      return;
    }

    if (!form.category) {
      toast.error("Please select a category.");
      return;
    }

    if (!form.videoFileId && !form.youtubeUrl.trim()) {
      toast.error("Upload a video or provide a YouTube URL.");
      return;
    }

    if (form.youtubeUrl.trim()) {
      try {
        new URL(form.youtubeUrl);
      } catch {
        toast.error("Please enter a valid YouTube URL.");
        return;
      }

      if (!getYoutubeEmbed(form.youtubeUrl)) {
        toast.error("Please enter a valid YouTube video URL.");
        return;
      }
    }

    for (let index = 0; index < songs.length; index++) {
      const song = songs[index];

      if (!song.title.trim() || song.title.trim().length < 2) {
        toast.error(`Song ${index + 1}: Enter a valid song title.`);
        return;
      }

      if (!song.artist.trim() || song.artist.trim().length < 2) {
        toast.error(`Song ${index + 1}: Enter a valid artist name.`);
        return;
      }

      if (!song.audioFileId) {
        toast.error(`Song ${index + 1}: Upload the audio file.`);
        return;
      }
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      videoFileId: form.videoFileId || undefined,
      youtubeUrl: form.youtubeUrl.trim(),
      thumbnailFileId: form.thumbnailFileId || undefined,
      accessType: form.accessType,
      isFeatured: form.isFeatured,
      isPublished: form.isPublished,

      songs: songs.map((song) => ({
        title: song.title.trim(),
        artist: song.artist.trim(),
        description: song.description.trim(),
        audioFileId: song.audioFileId,
        coverFileId: song.coverFileId || null,
        duration: Number(song.duration) || 0,
        isFeatured: song.isFeatured,
        isPublished: song.isPublished,
      })),
    };

    setSaving(true);

    try {
      if (isEditing) {
        await api.patch(`/videos/${editingId}`, payload);
        toast.success("Video updated successfully");
      } else {
        await api.post("/videos", payload);
        toast.success("Video created successfully");
      }

      setModalOpen(false);
      setEditingId(null);
      setForm(emptyForm);
      await loadVideos();
    } catch (error) {
      toast.error(getError(error));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (video) => {
    const confirmed = window.confirm(
      `Delete "${video.title}"? This will remove the video record.`
    );

    if (!confirmed) return;

    try {
      await api.delete(`/videos/${video._id}`);
      toast.success("Video deleted successfully");
      await loadVideos();
    } catch (error) {
      toast.error(getError(error));
    }
  };

  const toggleFeatured = async (video) => {
    try {
      await api.patch(`/videos/${video._id}`, {
        title: video.title,
        description: video.description || "",
        category:
          typeof video.category === "object"
            ? video.category._id
            : video.category,
        videoFileId: video.videoFileId || undefined,
        youtubeUrl: video.youtubeUrl || "",
        thumbnailFileId: video.thumbnailFileId || undefined,
        accessType: video.accessType,
        isFeatured: !video.isFeatured,
        isPublished: video.isPublished,
      });

      toast.success(
        video.isFeatured
          ? "Removed from featured videos"
          : "Added to featured videos"
      );

      await loadVideos();
    } catch (error) {
      toast.error(getError(error));
    }
  };

  const togglePublished = async (video) => {
    try {
      await api.patch(`/videos/${video._id}`, {
        title: video.title,
        description: video.description || "",
        category:
          typeof video.category === "object"
            ? video.category._id
            : video.category,
        videoFileId: video.videoFileId || undefined,
        youtubeUrl: video.youtubeUrl || "",
        thumbnailFileId: video.thumbnailFileId || undefined,
        accessType: video.accessType,
        isFeatured: video.isFeatured,
        isPublished: !video.isPublished,
      });

      toast.success(
        video.isPublished ? "Video unpublished" : "Video published"
      );

      await loadVideos();
    } catch (error) {
      toast.error(getError(error));
    }
  };

  const thumbnailPreview = form.thumbnailFileId
    ? mediaUrl(form.thumbnailFileId)
    : "";

  const youtubePreview = getYoutubeEmbed(form.youtubeUrl);

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        <Link href="/admin">
          <div className="flex gap-2 ">
            <FaArrowAltCircleLeft size={18} />
            <h4>Back</h4>
          </div>
        </Link>

        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center m-5">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.3em] text-amber-500">
              Rhythm & Frames / Admin
            </p>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Category Content
            </h1>

            <p className="mt-2 text-sm text-zinc-400">
              Manage wedding videos, thumbnails and category visibility.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={loadVideos}
              className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm text-zinc-300 transition hover:bg-white/5"
            >
              <FiRefreshCw />
              Refresh
            </button>

            <button
              onClick={openCreateModal}
              className="flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-sm font-bold text-black transition hover:bg-amber-400"
            >
              <FiPlus />
              Add Video
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
            <p className="text-sm text-zinc-400">Videos on this page</p>
            <p className="mt-2 text-3xl font-bold">{videos.length}</p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
            <p className="text-sm text-zinc-400">Published on this page</p>
            <p className="mt-2 text-3xl font-bold text-emerald-400">
              {publishedCount}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
            <p className="text-sm text-zinc-400">Total matching videos</p>
            <p className="mt-2 text-3xl font-bold">
              {pagination.total || 0}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-6 grid grid-cols-1 gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4 md:grid-cols-3">
          <div className="relative">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />

            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search videos..."
              className="w-full rounded-xl border border-white/10 bg-[#09090b] py-3 pl-11 pr-4 text-sm outline-none transition focus:border-amber-500"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(event) => {
              setCategoryFilter(event.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-white/10 bg-[#09090b] px-4 py-3 text-sm outline-none focus:border-amber-500"
          >
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category._id} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>

          <select
            value={accessFilter}
            onChange={(event) => {
              setAccessFilter(event.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-white/10 bg-[#09090b] px-4 py-3 text-sm outline-none focus:border-amber-500"
          >
            <option value="">All access types</option>
            <option value="free">Free</option>
            <option value="premium">Premium</option>
          </select>
        </div>

        {/* Video list */}
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04]">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
            <h2 className="font-semibold">All Videos</h2>
            <span className="text-xs text-zinc-500">
              {pagination.total || 0} results
            </span>
          </div>

          {loading ? (
            <div className="flex min-h-64 items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-amber-500 border-t-transparent" />
            </div>
          ) : videos.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
              <FiVideo className="mb-4 text-4xl text-zinc-600" />
              <h3 className="font-semibold">No videos found</h3>
              <p className="mt-2 text-sm text-zinc-500">
                Add a video or change your search filters.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {videos.map((video) => {
                const categoryName =
                  typeof video.category === "object"
                    ? video.category?.name
                    : "Category";

                return (
                  <div
                    key={video._id}
                    className="flex flex-col gap-4 p-5 transition hover:bg-white/[0.02] lg:flex-row lg:items-center"
                  >
                    <div className="h-24 w-full shrink-0 overflow-hidden rounded-xl bg-zinc-800 sm:w-40">
                      {video.thumbnailFileId ? (
                        <img
                          src={mediaUrl(video.thumbnailFileId)}
                          alt={video.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-zinc-500">
                          <FiVideo className="text-3xl" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold">{video.title}</h3>

                        {video.isFeatured && (
                          <span className="rounded-full bg-amber-500/10 px-2 py-1 text-xs text-amber-400">
                            Featured
                          </span>
                        )}
                      </div>

                      <p className="mb-3 line-clamp-2 text-sm text-zinc-500">
                        {video.description || "No description"}
                      </p>

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-white/5 px-2.5 py-1 text-xs text-zinc-300">
                          {categoryName || "Uncategorized"}
                        </span>

                        <StatusPill active={video.accessType === "free"}>
                          {video.accessType === "premium" ? "Premium" : "Free"}
                        </StatusPill>

                        <StatusPill active={video.isPublished}>
                          {video.isPublished ? "Published" : "Draft"}
                        </StatusPill>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                      <button
                        title="Preview"
                        onClick={() => setPreviewOpen(video)}
                        className="rounded-lg border border-white/10 p-2.5 text-zinc-300 hover:bg-white/10"
                      >
                        <FiEye />
                      </button>

                      <button
                        title="Toggle featured"
                        onClick={() => toggleFeatured(video)}
                        className={`rounded-lg border border-white/10 p-2.5 ${video.isFeatured
                          ? "text-amber-400"
                          : "text-zinc-400 hover:bg-white/10"
                          }`}
                      >
                        <FiStar />
                      </button>

                      <button
                        title={video.isPublished ? "Unpublish" : "Publish"}
                        onClick={() => togglePublished(video)}
                        className="rounded-lg border border-white/10 p-2.5 text-zinc-300 hover:bg-white/10"
                      >
                        {video.isPublished ? <FiEyeOff /> : <FiEye />}
                      </button>

                      <button
                        title="Edit"
                        onClick={() => openEditModal(video)}
                        className="rounded-lg border border-white/10 p-2.5 text-blue-400 hover:bg-white/10"
                      >
                        <FiEdit2 />
                      </button>

                      <button
                        title="Delete"
                        onClick={() => handleDelete(video)}
                        className="rounded-lg border border-white/10 p-2.5 text-red-400 hover:bg-red-500/10"
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          <div className="flex items-center justify-between border-t border-white/10 px-5 py-4">
            <p className="text-xs text-zinc-500">
              Page {page} of {Math.max(1, pagination.totalPages || 1)}
            </p>

            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
                className="rounded-lg border border-white/10 p-2 disabled:cursor-not-allowed disabled:opacity-30"
              >
                <FiChevronLeft />
              </button>

              <button
                disabled={page >= (pagination.totalPages || 1)}
                onClick={() => setPage((current) => current + 1)}
                className="rounded-lg border border-white/10 p-2 disabled:cursor-not-allowed disabled:opacity-30"
              >
                <FiChevronRight />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Create / Edit modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm">
          <div className="my-auto max-h-[94vh] w-full max-w-2xl overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] rounded-2xl border border-white/10 bg-[#171719] shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#171719] px-6 py-5">
              <div>
                <h2 className="text-xl font-bold">
                  {isEditing ? "Edit Video" : "Add New Video"}
                </h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Manage video details and publishing settings.
                </p>
              </div>

              <button
                onClick={closeModal}
                className="rounded-lg p-2 text-zinc-400 hover:bg-white/10"
              >
                <FiX />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-5 p-6">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Video title *
                </label>

                <input
                  required
                  minLength={2}
                  maxLength={150}
                  value={form.title}
                  onChange={(event) =>
                    updateField("title", event.target.value)
                  }
                  placeholder="e.g. Beautiful Haldi Ceremony"
                  className="w-full rounded-xl border border-white/10 bg-[#09090b] px-4 py-3 text-sm outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Description
                </label>

                <textarea
                  rows={3}
                  maxLength={1000}
                  value={form.description}
                  onChange={(event) =>
                    updateField("description", event.target.value)
                  }
                  placeholder="Describe this wedding video..."
                  className="w-full resize-none rounded-xl border border-white/10 bg-[#09090b] px-4 py-3 text-sm outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Category *
                </label>

                <select
                  required
                  value={form.category}
                  onChange={(event) =>
                    updateField("category", event.target.value)
                  }
                  className="w-full rounded-xl border border-white/10 bg-[#09090b] px-4 py-3 text-sm outline-none focus:border-amber-500"
                >
                  <option value="">Select category</option>
                  {categories.map((category) => (
                    <option key={category._id} value={category._id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Video upload */}
              <div className="rounded-xl border border-white/10 bg-[#0e0e10] p-4">
                <div className="mb-3 flex items-center gap-2">
                  <FiVideo className="text-amber-400" />
                  <h3 className="text-sm font-semibold">Video source</h3>
                </div>

                <label className="mb-2 block text-xs text-zinc-400">
                  Upload video (MP4, WebM, MOV)
                </label>

                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 px-4 py-5 text-sm text-zinc-300 transition hover:border-amber-500 hover:bg-amber-500/5">
                  {uploadingVideo ? (
                    <span>Uploading video...</span>
                  ) : (
                    <>
                      <FiUpload />
                      Choose video file
                    </>
                  )}

                  <input
                    type="file"
                    accept="video/mp4,video/webm,video/quicktime"
                    className="hidden"
                    disabled={uploadingVideo}
                    onChange={(event) => {
                      uploadFile(event.target.files?.[0], "video");
                      event.target.value = "";
                    }}
                  />
                </label>

                {form.videoFileId && (
                  <p className="mt-2 break-all text-xs text-emerald-400">
                    <FiVideo className="mr-1 inline" />
                    {videoFileName || "Video file attached"}
                  </p>
                )}

                <div className="my-4 flex items-center gap-3">
                  <div className="h-px flex-1 bg-white/10" />
                  <span className="text-xs text-zinc-500">OR</span>
                  <div className="h-px flex-1 bg-white/10" />
                </div>

                <label className="mb-2 block text-xs text-zinc-400">
                  YouTube URL
                </label>

                <input
                  type="url"
                  value={form.youtubeUrl}
                  onChange={(event) =>
                    handleYoutubeChange(event.target.value)
                  }
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full rounded-xl border border-white/10 bg-[#09090b] px-4 py-3 text-sm outline-none focus:border-amber-500"
                />

                {youtubePreview && (
                  <div className="mt-4 aspect-video overflow-hidden rounded-xl">
                    <iframe
                      src={youtubePreview}
                      title="YouTube preview"
                      className="h-full w-full"
                      allowFullScreen
                    />
                  </div>
                )}
              </div>

              {/* Thumbnail upload */}
              <div className="rounded-xl border border-white/10 bg-[#0e0e10] p-4">
                <div className="mb-3 flex items-center gap-2">
                  <FiImage className="text-amber-400" />
                  <h3 className="text-sm font-semibold">Thumbnail</h3>
                </div>

                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 px-4 py-5 text-sm text-zinc-300 transition hover:border-amber-500 hover:bg-amber-500/5">
                  {uploadingImage ? (
                    <span>Uploading image...</span>
                  ) : (
                    <>
                      <FiUpload />
                      Choose thumbnail
                    </>
                  )}

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    disabled={uploadingImage}
                    onChange={(event) => {
                      uploadFile(event.target.files?.[0], "image");
                      event.target.value = "";
                    }}
                  />
                </label>

                {form.thumbnailFileId && (
                  <div className="mt-3 flex items-center gap-3">
                    <img
                      src={thumbnailPreview}
                      alt="Thumbnail preview"
                      className="h-16 w-24 rounded-lg object-cover"
                    />
                    <span className="text-xs text-emerald-400">
                      {imageFileName || "Thumbnail attached"}
                    </span>
                  </div>
                )}
              </div>


              {/* Multiple Songs Section */}
              <div className="rounded-xl border border-white/10 bg-[#0e0e10] p-4">

                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">

                  <div className="flex items-center gap-2">
                    <FiMusic className="text-amber-400" />

                    <div>
                      <h3 className="text-sm font-semibold">
                        Songs for this video
                      </h3>

                      <p className="mt-1 text-xs text-zinc-500">
                        Add multiple songs to this category content.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={addSong}
                    className="flex items-center gap-2 rounded-lg bg-amber-500 px-3 py-2 text-xs font-bold text-black hover:bg-amber-400"
                  >
                    <FiPlus />
                    Add Song
                  </button>

                </div>

                {/* Existing associated songs */}
                {isEditing && (
                  <div className="mb-4 rounded-xl border border-white/10 p-3">

                    <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                      Already attached songs
                    </p>

                    {(videos.find((video) => video._id === editingId)?.songs || []).length === 0 ? (
                      <p className="text-xs text-zinc-500">
                        No songs attached yet.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {videos
                          .find((video) => video._id === editingId)
                          ?.songs?.map((song) => (
                            <div
                              key={song._id}
                              className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-2"
                            >
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium">
                                  {song.title}
                                </p>
                                <p className="text-xs text-zinc-500">
                                  {song.artist}
                                </p>
                              </div>

                              {/* <StatusPill active={song.isPublished}>
                                {!song.isPublished ? "Published" : "Draft"}
                              </StatusPill> */}
                            </div>
                          ))}
                      </div>
                    )}

                  </div>
                )}

                {/* New songs */}
                <div className="space-y-4">

                  {songs.map((song, index) => (
                    <div
                      key={index}
                      className="rounded-xl border border-white/10 bg-[#171719] p-4"
                    >

                      <div className="mb-4 flex items-center justify-between">

                        <h4 className="text-sm font-semibold text-amber-400">
                          Song {index + 1}
                        </h4>

                        <button
                          type="button"
                          onClick={() => removeSong(index)}
                          className="flex items-center gap-1 text-xs text-red-400 hover:text-red-300"
                        >
                          <FiMinusCircle />
                          Remove
                        </button>

                      </div>

                      {/* Song title */}
                      <div className="mb-3">
                        <label className="mb-2 block text-xs text-zinc-400">
                          Song title *
                        </label>

                        <input
                          value={song.title}
                          onChange={(event) =>
                            updateSong(index, "title", event.target.value)
                          }
                          placeholder="Enter song title"
                          minLength={2}
                          maxLength={150}
                          className="w-full rounded-lg border border-white/10 bg-[#09090b] px-3 py-2.5 text-sm outline-none focus:border-amber-500"
                        />
                      </div>

                      {/* Artist */}
                      <div className="mb-3">
                        <label className="mb-2 block text-xs text-zinc-400">
                          Artist *
                        </label>

                        <input
                          value={song.artist}
                          onChange={(event) =>
                            updateSong(index, "artist", event.target.value)
                          }
                          placeholder="Enter artist name"
                          minLength={2}
                          maxLength={100}
                          className="w-full rounded-lg border border-white/10 bg-[#09090b] px-3 py-2.5 text-sm outline-none focus:border-amber-500"
                        />
                      </div>

                      {/* Description */}
                      <div className="mb-3">
                        <label className="mb-2 block text-xs text-zinc-400">
                          Description
                        </label>

                        <textarea
                          rows={2}
                          maxLength={1000}
                          value={song.description}
                          onChange={(event) =>
                            updateSong(index, "description", event.target.value)
                          }
                          placeholder="Song description..."
                          className="w-full resize-none rounded-lg border border-white/10 bg-[#09090b] px-3 py-2.5 text-sm outline-none focus:border-amber-500"
                        />
                      </div>

                      {/* Duration */}
                      <div className="mb-3">
                        <label className="mb-2 block text-xs text-zinc-400">
                          Duration (seconds)
                        </label>

                        <input
                          type="number"
                          min="0"
                          value={song.duration}
                          onChange={(event) =>
                            updateSong(index, "duration", event.target.value)
                          }
                          className="w-full rounded-lg border border-white/10 bg-[#09090b] px-3 py-2.5 text-sm outline-none focus:border-amber-500"
                        />
                      </div>

                      {/* Audio upload */}
                      <div className="mb-3">
                        <label className="mb-2 block text-xs text-zinc-400">
                          Song audio *
                        </label>

                        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-white/20 px-3 py-4 text-xs text-zinc-300 hover:border-amber-500">

                          <FiUpload />

                          {uploadingSongAudio
                            ? "Uploading audio..."
                            : song.audioFileId
                              ? "Audio uploaded - Choose another"
                              : "Choose audio file"}

                          <input
                            type="file"
                            accept=".mp3,.wav,.m4a,audio/mpeg,audio/wav,audio/mp4"
                            className="hidden"
                            disabled={uploadingSongAudio}
                            onChange={(event) => {
                              uploadSongMedia(
                                event.target.files?.[0],
                                index,
                                "audio"
                              );
                              event.target.value = "";
                            }}
                          />

                        </label>

                        {song.audioFileId && (
                          <p className="mt-2 text-xs text-emerald-400">
                            Audio file attached
                          </p>
                        )}
                      </div>

                      {/* Cover upload */}
                      <div className="mb-3">
                        <label className="mb-2 block text-xs text-zinc-400">
                          Song cover (optional)
                        </label>

                        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-white/20 px-3 py-4 text-xs text-zinc-300 hover:border-amber-500">

                          <FiImage />

                          {uploadingSongCover
                            ? "Uploading cover..."
                            : song.coverFileId
                              ? "Cover uploaded - Choose another"
                              : "Choose cover image"}

                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif"
                            className="hidden"
                            disabled={uploadingSongCover}
                            onChange={(event) => {
                              uploadSongMedia(
                                event.target.files?.[0],
                                index,
                                "image"
                              );
                              event.target.value = "";
                            }}
                          />

                        </label>

                        {song.coverFileId && (
                          <img
                            src={mediaUrl(song.coverFileId)}
                            alt="Song cover"
                            className="mt-3 h-16 w-16 rounded-lg object-cover"
                          />
                        )}
                      </div>

                      {/* Song publish status */}
                      <label className="flex cursor-pointer items-center justify-between rounded-lg border border-white/10 p-3">

                        <div>
                          <p className="text-xs font-medium">
                            Publish song
                          </p>

                          <p className="mt-1 text-xs text-zinc-500">
                            Make this song visible publicly.
                          </p>
                        </div>

                        <input
                          type="checkbox"
                          checked={song.isPublished}
                          onChange={(event) =>
                            updateSong(index, "isPublished", event.target.checked)
                          }
                          className="h-4 w-4 accent-amber-500"
                        />

                      </label>

                    </div>
                  ))}

                  {songs.length === 0 && (
                    <div className="rounded-xl border border-dashed border-white/10 p-6 text-center">

                      <FiMusic className="mx-auto mb-2 text-2xl text-zinc-600" />

                      <p className="text-sm text-zinc-400">
                        No new songs added.
                      </p>

                      <p className="mt-1 text-xs text-zinc-600">
                        Click Add Song to attach songs to this video.
                      </p>

                    </div>
                  )}

                </div>
              </div>

              {/* Access */}
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Access type
                </label>

                {/* <div className="grid grid-cols-2 gap-3">
                  {["free", "premium"].map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => updateField("accessType", type)}
                      className={`rounded-xl border px-4 py-3 text-sm font-semibold capitalize transition ${form.accessType === type
                        ? "border-amber-500 bg-amber-500/10 text-amber-400"
                        : "border-white/10 text-zinc-400 hover:bg-white/5"
                        }`}
                    >
                      {type}
                    </button>
                  ))}
                </div> */}
              </div>

              {/* Toggles */}
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 p-4">
                  <div>
                    <p className="text-sm font-medium">Featured video</p>
                    <p className="mt-1 text-xs text-zinc-500">
                      Show in featured sections
                    </p>
                  </div>

                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(event) =>
                      updateField("isFeatured", event.target.checked)
                    }
                    className="h-4 w-4 accent-amber-500"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 p-4">
                  <div>
                    <p className="text-sm font-medium">Publish video</p>
                    <p className="mt-1 text-xs text-zinc-500">
                      Make visible publicly
                    </p>
                  </div>

                  <input
                    type="checkbox"
                    checked={form.isPublished}
                    onChange={(event) =>
                      updateField("isPublished", event.target.checked)
                    }
                    className="h-4 w-4 accent-amber-500"
                  />
                </label>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled=
                  {
                  saving          || 
                  uploadingVideo  || 
                  uploadingImage  || 
                  uploadingSongAudio || 
                  uploadingSongCover
                }
                  className="rounded-xl border border-white/10 px-5 py-3 text-sm text-zinc-300 hover:bg-white/5 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving || uploadingVideo || uploadingImage}
                  className="rounded-xl bg-amber-500 px-6 py-3 text-sm font-bold text-black transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : isEditing
                      ? "Update Video"
                      : "Create Video"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Preview modal */}
      {previewOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4">
          <div className="w-full max-w-3xl overflow-hidden rounded-2xl border border-white/10 bg-[#171719]">
            <div className="flex items-center justify-between border-b border-white/10 p-4">
              <h3 className="font-semibold">{previewOpen.title}</h3>

              <button
                onClick={() => setPreviewOpen(null)}
                className="rounded-lg p-2 text-zinc-400 hover:bg-white/10"
              >
                <FiX />
              </button>
            </div>

            <div className="aspect-video bg-black">
              {previewOpen.youtubeUrl ? (
                <iframe
                  src={getYoutubeEmbed(previewOpen.youtubeUrl)}
                  title={previewOpen.title}
                  className="h-full w-full"
                  allowFullScreen
                />
              ) : previewOpen.videoFileId ? (
                <video
                  src={mediaUrl(previewOpen.videoFileId)}
                  controls
                  className="h-full w-full"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-zinc-500">
                  No video source available
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
