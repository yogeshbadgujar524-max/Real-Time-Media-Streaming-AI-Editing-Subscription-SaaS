
"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, Music, Image as ImageIcon, Upload, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import api from "@/lib/axios";

const initialForm = {
  title: "",
  artist: "",
  description: "",
  accessType: "free",
  duration: "",
  isFeatured: false,
  isPublished: false,
};

export default function SongFormModal({
  open,
  onClose,
  onSaved,
  mode = "standalone",
  categoryId = null,
  song = null,
}) {
  const isCategoryMode = mode === "category";
  const isEditing = Boolean(song);

  const [form, setForm] = useState(initialForm);
  const [audioFile, setAudioFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [audioName, setAudioName] = useState("");
  const [coverPreview, setCoverPreview] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;

    setForm({
      title: song?.title || "",
      artist: song?.artist || "",
      description: song?.description || "",
      accessType: song?.accessType || "free",
      duration: song?.duration ?? "",
      isFeatured: song?.isFeatured ?? false,
      isPublished: song?.isPublished ?? false,
    });

    setAudioFile(null);
    setCoverFile(null);
    setAudioName("");
    setCoverPreview(song?.coverUrl || song?.cover?.url || "");
  }, [open, song]);

  useEffect(() => {
    if (!coverFile) return;

    const url = URL.createObjectURL(coverFile);
    setCoverPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [coverFile]);

  if (!open) return null;

  const updateField = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const uploadMedia = async (file, type) => {
    const body = new FormData();
    body.append("file", file);

    const response = await api.post(
      type === "audio" ? "/media/upload/audio" : "/media/upload/image",
      body,
      { headers: { "Content-Type": "multipart/form-data" } }
    );

    const data = response?.data?.data;
    const fileId = data?.media?.fileId || data?.fileId;

    if (!fileId) {
      throw new Error(`Could not get the uploaded ${type} file ID.`);
    }

    return fileId;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.title.trim() || !form.artist.trim()) {
      toast.error("Please enter the song title and artist.");
      return;
    }

    if (!isEditing && !audioFile) {
      toast.error("Please select an audio file.");
      return;
    }

    if (isCategoryMode && !categoryId) {
      toast.error("Please select a category first.");
      return;
    }

    try {
      setLoading(true);

      let audioFileId = song?.audioFileId?._id || song?.audioFileId;
      let coverFileId = song?.coverFileId?._id || song?.coverFileId || null;

      if (audioFile) {
        audioFileId = await uploadMedia(audioFile, "audio");
      }

      if (coverFile) {
        coverFileId = await uploadMedia(coverFile, "image");
      }

      const payload = {
        title: form.title.trim(),
        artist: form.artist.trim(),
        description: form.description.trim(),
        audioFileId,
        duration: Number(form.duration) || 0,
        isFeatured: form.isFeatured,
        isPublished: form.isPublished,
      };

      if (coverFileId) {
        payload.coverFileId = coverFileId;
      }

      if (isEditing) {
        // Keep the song's category/access classification unchanged on edit.
        if (!isCategoryMode) {
          payload.accessType = form.accessType;
        }
      } else if (isCategoryMode) {
        payload.category = categoryId;
        // Category songs do not expose a Free/Premium setting.
      } else {
        // Standalone songs use the Song model's default category: null.
        payload.accessType = form.accessType;
      }

      if (!payload.audioFileId) {
        throw new Error("Audio file is missing. Please upload an audio file.");
      }

      if (isEditing) {
        await api.patch(`/songs/${song._id}`, payload);
        toast.success("Song updated successfully.");
      } else {
        await api.post("/songs", payload);
        toast.success("Song created successfully.");
      }

      await onSaved?.();
      onClose?.();
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
        error?.message ||
        "Unable to save song."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-100";

  const labelClass = "mb-2 block text-sm font-medium text-gray-700";

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onMouseDown={(event) => {
          if (event.target === event.currentTarget && !loading) onClose?.();
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 18, scale: 0.98 }}
          className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 sm:px-7">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                {isEditing ? "Edit Song" : "Add New Song"}
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                {isCategoryMode
                  ? "Add a song to this category."
                  : "Manage a standalone song."}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-full p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 disabled:opacity-50"
              aria-label="Close modal"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-7">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Song Title *</label>
                  <input
                    className={inputClass}
                    value={form.title}
                    onChange={(e) => updateField("title", e.target.value)}
                    placeholder="Enter song title"
                    required
                    maxLength={150}
                  />
                </div>

                <div>
                  <label className={labelClass}>Artist *</label>
                  <input
                    className={inputClass}
                    value={form.artist}
                    onChange={(e) => updateField("artist", e.target.value)}
                    placeholder="Enter artist name"
                    required
                    maxLength={100}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Description</label>
                <textarea
                  className={inputClass}
                  rows={3}
                  value={form.description}
                  onChange={(e) => updateField("description", e.target.value)}
                  placeholder="Write a short description..."
                  maxLength={1000}
                />
              </div>

              {!isCategoryMode && (
                <div>
                  <label className={labelClass}>Access Type</label>
                  <select
                    className={inputClass}
                    value={form.accessType}
                    onChange={(e) => updateField("accessType", e.target.value)}
                  >
                    <option value="free">Free</option>
                    <option value="premium">Premium</option>
                  </select>
                </div>
              )}

              <div>
                <label className={labelClass}>Duration (seconds)</label>
                <input
                  type="number"
                  min="0"
                  className={inputClass}
                  value={form.duration}
                  onChange={(e) => updateField("duration", e.target.value)}
                  placeholder="Example: 240"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Audio File {!isEditing && "*"}</label>
                  <label className="flex min-h-28 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 p-4 text-center transition hover:border-amber-400 hover:bg-amber-50/40">
                    <Music className="mb-2 text-amber-600" size={23} />
                    <span className="text-sm font-medium text-gray-700">
                      {audioFile?.name || audioName || "Choose audio file"}
                    </span>
                    <span className="mt-1 text-xs text-gray-400">
                      {isEditing ? "Leave empty to keep current audio" : "Select an audio file"}
                    </span>
                    <input
                      type="file"
                      accept="audio/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) setAudioFile(file);
                      }}
                    />
                  </label>
                  {isEditing && !audioFile && (
                    <p className="mt-1 text-xs text-gray-500">
                      Current audio will be retained.
                    </p>
                  )}
                </div>

                <div>
                  <label className={labelClass}>Cover Image</label>
                  <label className="flex min-h-28 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 p-3 text-center transition hover:border-amber-400">
                    {coverPreview ? (
                      <img
                        src={coverPreview}
                        alt="Song cover preview"
                        className="h-20 w-20 rounded-lg object-cover"
                      />
                    ) : (
                      <ImageIcon className="mb-2 text-amber-600" size={23} />
                    )}
                    <span className="mt-2 text-sm font-medium text-gray-700">
                      {coverFile ? coverFile.name : "Choose cover image"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) setCoverFile(file);
                      }}
                    />
                  </label>
                </div>
              </div>

              <div className="flex flex-wrap gap-5 rounded-xl bg-gray-50 p-4">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => updateField("isFeatured", e.target.checked)}
                    className="h-4 w-4 accent-amber-600"
                  />
                  Featured Song
                </label>

                <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    checked={form.isPublished}
                    onChange={(e) => updateField("isPublished", e.target.checked)}
                    className="h-4 w-4 accent-amber-600"
                  />
                  Publish Song
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-gray-100 px-5 py-4 sm:px-7">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-xl bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Upload size={16} />
                    {isEditing ? "Update Song" : "Save Song"}
                  </>
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
