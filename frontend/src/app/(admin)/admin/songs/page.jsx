
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import api from "@/lib/axios";
import toast from "react-hot-toast";
import {
  FiPlus,
  FiSearch,
  FiEdit2,
  FiTrash2,
  FiMusic,
  FiChevronLeft,
  FiChevronRight,
  FiPlay,
} from "react-icons/fi";
import { FaArrowAltCircleLeft } from "react-icons/fa";
import SongFormModal from "@/components/admin/songs/SongFormModal";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "";
const MEDIA_BASE = API_BASE.replace(/\/api\/?$/, "");

const getMediaUrl = (fileId) => {
  if (!fileId) return "";
  return `${MEDIA_BASE}/api/media/${fileId}`;
};

const getErrorMessage = (error) =>
  error?.response?.data?.message || "Something went wrong. Please try again.";

export default function AdminSongsPage() {
  const [songs, setSongs] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    total: 0,
    totalPages: 1,
  });

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingSong, setEditingSong] = useState(null);

  const fetchSongs = async () => {
    try {
      setLoading(true);

      const response = await api.get("/songs/admin", {
        params: {
          page,
          limit: 10,
          search: search.trim() || undefined,
        },
      });

      const result = response.data.data;

      setSongs(result.songs || []);
      setPagination(
        result.pagination || {
          page: 1,
          total: 0,
          totalPages: 1,
        }
      );
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSongs();
  }, [page, search]);

  const openCreateModal = () => {
    setEditingSong(null);
    setModalOpen(true);
  };

  const openEditModal = (song) => {
    setEditingSong(song);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingSong(null);
  };

  const updateSongStatus = async (song, field) => {
    try {
      const nextValue = !song[field];

      await api.patch(`/songs/${song._id}`, {
        [field]: nextValue,
      });

      setSongs((previous) =>
        previous.map((item) =>
          item._id === song._id
            ? { ...item, [field]: nextValue }
            : item
        )
      );

      toast.success(
        `${field === "isPublished" ? "Publish" : "Featured"} status updated`
      );
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const updateAccessType = async (song, accessType) => {
    try {
      await api.patch(`/songs/${song._id}`, { accessType });

      setSongs((previous) =>
        previous.map((item) =>
          item._id === song._id
            ? { ...item, accessType }
            : item
        )
      );

      toast.success("Song access updated");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const deleteSong = async (song) => {
    const confirmed = window.confirm(
      `Delete "${song.title}"? This will remove the song record.`
    );

    if (!confirmed) return;

    try {
      await api.delete(`/songs/${song._id}`);
      toast.success("Song deleted successfully");

      if (songs.length === 1 && page > 1) {
        setPage((previous) => previous - 1);
      } else {
        await fetchSongs();
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 p-4 text-white sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <Link href="/admin">
          <div className="mb-5 flex items-center gap-2 text-slate-300 hover:text-amber-400">
            <FaArrowAltCircleLeft size={18} />
            <span>Back</span>
          </div>
        </Link>

        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.3em] text-amber-400">
              Content Management
            </p>
            <h1 className="text-3xl font-bold sm:text-4xl">
              Songs Management
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              Manage standalone songs, uploads and song visibility.
            </p>
          </div>

          <button
            onClick={openCreateModal}
            className="flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-amber-400"
          >
            <FiPlus size={19} />
            Add New Song
          </button>
        </div>

        {/* Summary */}
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
            <span className="text-sm text-slate-400">Total Standalone Songs</span>
            <p className="mt-3 text-3xl font-bold">{pagination.total}</p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
            <span className="text-sm text-slate-400">Published on Page</span>
            <p className="mt-3 text-3xl font-bold">
              {songs.filter((song) => song.isPublished).length}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
            <span className="text-sm text-slate-400">Featured on Page</span>
            <p className="mt-3 text-3xl font-bold">
              {songs.filter((song) => song.isFeatured).length}
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="mb-6">
          <div className="relative">
            <FiSearch
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
              size={19}
            />
            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search by song title or artist..."
              className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-3 pl-11 pr-4 text-sm outline-none transition focus:border-amber-500"
            />
          </div>
        </div>

        {/* Songs Table */}
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
          <div className="overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            <table className="w-full min-w-[1050px] text-left">
              <thead className="border-b border-white/10 bg-white/[0.04]">
                <tr className="text-xs uppercase tracking-wider text-slate-400">
                  <th className="px-5 py-4">Song</th>
                  <th className="px-5 py-4">Access</th>
                  <th className="px-5 py-4">Featured</th>
                  <th className="px-5 py-4">Published</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-white/10">
                {loading ? (
                  <tr>
                    <td colSpan="5" className="px-5 py-14 text-center text-slate-400">
                      Loading songs...
                    </td>
                  </tr>
                ) : songs.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-5 py-14 text-center text-slate-400">
                      <FiMusic className="mx-auto mb-3" size={28} />
                      No standalone songs found.
                    </td>
                  </tr>
                ) : (
                  songs.map((song) => (
                    <tr key={song._id} className="transition hover:bg-white/[0.03]">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-slate-800">
                            {song.coverFileId ? (
                              <img
                                src={getMediaUrl(song.coverFileId)}
                                alt={song.title}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center text-amber-400">
                                <FiMusic size={23} />
                              </div>
                            )}
                          </div>

                          <div>
                            <p className="font-semibold text-white">{song.title}</p>
                            <p className="mt-1 text-sm text-slate-400">{song.artist}</p>

                            {song.audioFileId && (
                              <a
                                href={getMediaUrl(song.audioFileId)}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-1 inline-flex items-center gap-1 text-xs text-amber-400 hover:text-amber-300"
                              >
                                <FiPlay size={12} />
                                Preview audio
                              </a>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        {/* <select
                          value={song.accessType || "free"}
                          onChange={(event) =>
                            updateAccessType(song, event.target.value)
                          }
                          className="rounded-lg border border-white/10 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-amber-500"
                        >
                          <option value="free">Free</option>
                          <option value="premium">Premium</option>
                        </select> */}
                        <h4>{song.accessType || "Free"}</h4>
                      </td>

                      <td className="px-5 py-4">
                        <button
                          onClick={() => updateSongStatus(song, "isFeatured")}
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                            song.isFeatured
                              ? "bg-amber-500/15 text-amber-400"
                              : "bg-slate-700/50 text-slate-400"
                          }`}
                        >
                          {song.isFeatured ? "Featured" : "Not featured"}
                        </button>
                      </td>

                      <td className="px-5 py-4">
                        <button
                          onClick={() => updateSongStatus(song, "isPublished")}
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                            song.isPublished
                              ? "bg-emerald-500/15 text-emerald-400"
                              : "bg-slate-700/50 text-slate-400"
                          }`}
                        >
                          {song.isPublished ? "Published" : "Draft"}
                        </button>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => openEditModal(song)}
                            title="Edit song"
                            className="rounded-lg border border-white/10 p-2.5 text-slate-300 transition hover:border-amber-500 hover:text-amber-400"
                          >
                            <FiEdit2 size={16} />
                          </button>

                          <button
                            onClick={() => deleteSong(song)}
                            title="Delete song"
                            className="rounded-lg border border-white/10 p-2.5 text-slate-300 transition hover:border-red-500 hover:text-red-400"
                          >
                            <FiTrash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex flex-col items-center justify-between gap-3 border-t border-white/10 px-5 py-4 sm:flex-row">
            <p className="text-sm text-slate-400">
              Total {pagination.total || 0} standalone songs
            </p>

            <div className="flex items-center gap-3">
              <button
                disabled={page <= 1 || loading}
                onClick={() => setPage((previous) => previous - 1)}
                className="rounded-lg border border-white/10 p-2 disabled:cursor-not-allowed disabled:opacity-30"
              >
                <FiChevronLeft />
              </button>

              <span className="text-sm text-slate-300">
                Page {page} of {pagination.totalPages || 1}
              </span>

              <button
                disabled={page >= (pagination.totalPages || 1) || loading}
                onClick={() => setPage((previous) => previous + 1)}
                className="rounded-lg border border-white/10 p-2 disabled:cursor-not-allowed disabled:opacity-30"
              >
                <FiChevronRight />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Shared reusable form */}
      <SongFormModal
        open={modalOpen}
        onClose={closeModal}
        onSaved={fetchSongs}
        mode="standalone"
        song={editingSong}
      />
    </div>
  );
}
