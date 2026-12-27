
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiHeart,
  FiPlay,
  FiPause,
  FiTrash2,
  FiMusic,
  FiLock,
  FiAward,
  FiRefreshCw,
  FiHeadphones,
  FiX,
  FiArrowRight,
  FiDownload,
} from "react-icons/fi";

import { useAuth } from "@/context/AuthContext";
import api from "@/lib/axios";
import toast from "react-hot-toast";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
).replace(/\/$/, "");

function getResponseList(response) {
  const body = response?.data;

  const payload = body?.message ?? body?.data;

  if (Array.isArray(payload?.favorites)) {
    return payload.favorites;
  }

  if (Array.isArray(body?.message?.favorites)) {
    return body.message.favorites;
  }

  if (Array.isArray(body?.data?.favorites)) {
    return body.data.favorites;
  }

  if (Array.isArray(payload)) {
    return payload;
  }

  if (Array.isArray(body?.favorites)) {
    return body.favorites;
  }

  return [];
}

function getSong(item) {
  return item?.song || item?.songId || item;
}

function getMediaId(file) {
  if (!file) return "";
  if (typeof file === "string") return file;
  return file?._id || file?.id || "";
}

function getMediaUrl(file) {
  const id = getMediaId(file);
  return id ? `${API_BASE}/media/${id}` : "";
}

function formatDuration(duration) {
  if (!duration || !Number.isFinite(Number(duration))) return "--:--";

  const seconds = Math.floor(Number(duration));
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

export default function FavoritesPage() {
  const { user, loading: authLoading } = useAuth();

  const audioRef = useRef(null);

  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState(null);

  const [currentSongId, setCurrentSongId] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const [subscription, setSubscription] = useState(null);
  const [showPremiumModal, setShowPremiumModal] = useState(false);

  const [downloadLoading, setDownloadLoading] = useState({});

  const isPremiumUser =
    subscription?.status === "active" &&
    subscription?.endDate &&
    new Date(subscription.endDate).getTime() > Date.now();

  // Fetch favorite songs
  const fetchFavorites = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/favorites");
      const favorites = getResponseList(response);

      const formattedSongs = favorites
        .map(getSong)
        .filter((song) => song && (song._id || song.id));

      setSongs(formattedSongs);
    } catch (err) {
      console.error("Favorites fetch error:", err);

      setError(
        err?.response?.data?.message ||
        "Unable to load your favorite songs."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch subscription status
  const fetchSubscription = useCallback(async () => {
    try {
      const response = await api.get("/subscriptions/me");
      const body = response?.data;

      const currentSubscription =
        body?.data && typeof body.data === "object"
          ? body.data
          : body?.message && typeof body.message === "object"
            ? body.message
            : null;

      setSubscription(currentSubscription);
    } catch (err) {
      console.error("Subscription fetch error:", err);
      setSubscription(null);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      setSongs([]);
      setLoading(false);
      return;
    }

    fetchFavorites();
    fetchSubscription();
  }, [user, authLoading, fetchFavorites, fetchSubscription]);

  // Stop audio when leaving the page
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
      }
    };
  }, []);

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }

    setCurrentSongId(null);
    setIsPlaying(false);
  };

  // Play / pause song
  const handlePlay = async (song) => {
    const songId = song._id || song.id;

    if (
      song.accessType === "premium" &&
      !isPremiumUser
    ) {
      setShowPremiumModal(true);
      return;
    }

    const audioId = getMediaId(song.audioFileId);

    if (!audioId) {
      toast.error("Audio file is not available.");
      return;
    }

    const audioUrl = getMediaUrl(song.audioFileId);

    try {
      if (currentSongId === songId && audioRef.current) {
        if (audioRef.current.paused) {
          await audioRef.current.play();
          setIsPlaying(true);
        } else {
          audioRef.current.pause();
          setIsPlaying(false);
        }

        return;
      }

      if (!audioRef.current) return;

      audioRef.current.pause();
      audioRef.current.src = audioUrl;
      audioRef.current.load();

      setCurrentSongId(songId);

      await audioRef.current.play();
      setIsPlaying(true);
    } catch (err) {
      console.error("Audio playback error:", err);
      setIsPlaying(false);
      toast.error("Unable to play this song. Please try again.");
    }
  };

  // Remove song from favorites
  const handleRemoveFavorite = async (songId) => {
    try {
      setRemovingId(songId);

      if (currentSongId === songId) {
        stopAudio();
      }

      await api.delete("/favorites", {
        data: { songId },
      });

      setSongs((previous) =>
        previous.filter(
          (song) => (song._id || song.id) !== songId
        )
      );

      toast.success("Removed from favorites.");
    } catch (err) {
      console.error("Remove favorite error:", err);

      toast.error(
        err?.response?.data?.message ||
        "Unable to remove this song."
      );
    } finally {
      setRemovingId(null);
    }
  };

  const handleAudioEnded = () => {
    setIsPlaying(false);
    setCurrentSongId(null);
  };

  const handleAudioError = () => {
    setIsPlaying(false);
    toast.error("Unable to load the audio file.");
  };


  // Handle Download
  const handleDownload = async (song) => {
    const songId = String(song._id || song.id);
    const audioId = getMediaId(song.audioFileId);

    if (!audioId) {
      toast.error("Audio file is not available.");
      return;
    }

    const isPremium = song.accessType === "premium";

    if (isPremium && !isPremiumUser) {
      setShowPremiumModal(true);
      return;
    }

    if (downloadLoading[songId]) return;

    try {
      setDownloadLoading((prev) => ({
        ...prev,
        [songId]: true,
      }));

      const response = await api.get(
        `/media/${audioId}/download`,
        { responseType: "blob" }
      );

      const blob = new Blob([response.data], {
        type: response.data.type || "audio/mpeg",
      });

      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = downloadUrl;
      
      const mimeType = response.data.type || "";

      const extension = mimeType.includes("wav")
        ? "wav"
        : mimeType.includes("mp4")
          ? "m4a"
          : "mp3";

      const safeTitle = (song.title || "song").replace(
        /[\\/:*?"<>|]/g,
        "_"
      );

      link.download = `${safeTitle}.${extension}`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(downloadUrl);

      toast.success("Song download started.");
    } catch (error) {
      console.error("Download error:", error);
      toast.error(
        "Unable to download this song. Please check your access and try again."
      );
    } finally {
      setDownloadLoading((prev) => ({
        ...prev,
        [songId]: false,
      }));
    }
  };

  // Authentication loading
  if (authLoading || loading) {
    return (
      <div className="flex min-h-[75vh] items-center justify-center bg-[#f8f7f3]">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#e9eee8]">
            <FiMusic className="animate-pulse text-2xl text-[#285c45]" />
          </div>
          <p className="mt-4 text-sm font-medium text-gray-500">
            Loading your favorite songs...
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-[75vh] items-center justify-center bg-[#f8f7f3] px-5">
        <div className="max-w-md text-center">
          <FiHeart className="mx-auto text-5xl text-[#285c45]" />
          <h1 className="mt-5 text-2xl font-bold text-[#203b32]">
            Your favorites are waiting
          </h1>
          <p className="mt-3 text-sm text-gray-500">
            Login to view and listen to your favorite wedding songs.
          </p>
          <Link
            href="/login"
            className="mt-6 inline-flex rounded-full bg-[#285c45] px-7 py-3 text-sm font-semibold text-white hover:bg-[#1d4835]"
          >
            Login Now
          </Link>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8f7f3] pb-20">
      <audio
        ref={audioRef}
        onEnded={handleAudioEnded}
        onError={handleAudioError}
      />

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#203b32] px-5 py-16 text-white md:py-24">
        <div className="absolute -right-20 -top-28 h-80 w-80 rounded-full bg-[#c9aa70]/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-[#a5b9a5]/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <div className="flex items-center gap-2 text-sm font-medium uppercase tracking-[0.25em] text-[#d9c391]">
              <FiHeart />
              Your personal collection
            </div>

            <h1 className="mt-5 text-4xl font-semibold tracking-tight md:text-6xl">
              Your Favorite
              <span className="block font-serif italic text-[#d9c391]">
                Wedding Songs
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-7 text-white/65 md:text-base">
              Keep the melodies you love close. Your special moments,
              your favorite music, all in one place.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-5 py-3 text-sm">
                <FiHeart className="text-[#d9c391]" />
                {songs.length} Favorite Songs
              </div>

              <Link
                href="/songs"
                className="inline-flex items-center gap-2 rounded-full bg-[#d9c391] px-5 py-3 text-sm font-semibold text-[#203b32] transition hover:bg-white"
              >
                Explore Songs
                <FiArrowRight />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Songs section */}
      <section className="mx-auto max-w-7xl px-5 py-12 md:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#a58c5c]">
              Your collection
            </p>
            <h2 className="mt-2 text-2xl font-bold text-[#203b32] md:text-3xl">
              Saved Songs
            </h2>
          </div>

          <button
            onClick={fetchFavorites}
            className="inline-flex items-center gap-2 rounded-full border border-[#dedbd1] bg-white px-4 py-2.5 text-sm font-medium text-[#285c45] transition hover:border-[#285c45]"
          >
            <FiRefreshCw />
            Refresh
          </button>
        </div>

        {error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
            <p className="font-semibold text-red-700">{error}</p>
            <button
              onClick={fetchFavorites}
              className="mt-4 rounded-full bg-[#285c45] px-6 py-2.5 text-sm text-white"
            >
              Try Again
            </button>
          </div>
        ) : songs.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl border border-[#e8e4da] bg-white px-6 py-16 text-center shadow-sm"
          >
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#edf2ec]">
              <FiHeart className="text-3xl text-[#285c45]" />
            </div>

            <h3 className="mt-6 text-xl font-bold text-[#203b32]">
              No favorite songs yet
            </h3>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-gray-500">
              Discover beautiful wedding songs and save the ones
              you love by tapping the heart icon.
            </p>

            <Link
              href="/songs"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#285c45] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#1d4835]"
            >
              <FiMusic />
              Discover Songs
            </Link>
          </motion.div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence>
              {songs.map((song, index) => {
                const songId = song._id || song.id;
                const isCurrent = currentSongId === songId;
                const isPremium = song.accessType === "premium";
                const isLocked = isPremium && !isPremiumUser;
                const coverUrl = getMediaUrl(song.coverFileId);

                return (
                  <motion.article
                    key={songId}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ delay: index * 0.04 }}
                    className={`group overflow-hidden rounded-2xl border bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg ${isCurrent
                      ? "border-[#bda574]"
                      : "border-[#e9e5dc]"
                      }`}
                  >
                    <div className="relative aspect-[16/10] overflow-hidden bg-[#e8ece6]">
                      {coverUrl ? (
                        <img
                          src={coverUrl}
                          alt={song.title || "Song cover"}
                          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <FiMusic className="text-5xl text-[#8da08f]" />
                        </div>
                      )}

                      <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/10" />

                      {isPremium && (
                        <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-[#d9c391] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#203b32]">
                          {isLocked ? <FiLock /> : <FiAward />}
                          Premium
                        </span>
                      )}

                      <button
                        onClick={() => handleRemoveFavorite(songId)}
                        disabled={removingId === songId}
                        aria-label="Remove from favorites"
                        title="Remove from favorites"
                        className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-sm transition hover:bg-red-500 disabled:opacity-50"
                      >
                        {removingId === songId ? (
                          <FiRefreshCw className="animate-spin" />
                        ) : (
                          <FiTrash2 />
                        )}
                      </button>

                      <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                        <div className="min-w-0 text-white">
                          <p className="truncate text-lg font-semibold">
                            {song.title}
                          </p>
                          <p className="mt-1 truncate text-xs text-white/75">
                            {song.artist || "Unknown Artist"}
                          </p>
                        </div>

                        <button
                          onClick={() => handlePlay(song)}
                          aria-label={isCurrent && isPlaying ? "Pause song" : "Play song"}
                          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#d9c391] text-[#203b32] shadow-lg transition hover:scale-105 hover:bg-white"
                        >
                          {isLocked ? (
                            <FiLock size={19} />
                          ) : isCurrent && isPlaying ? (
                            <FiPause size={20} />
                          ) : (
                            <FiPlay size={20} className="ml-0.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="p-4">
                      <div className="flex items-center justify-between gap-3 text-xs text-gray-500">
                        <span className="flex min-w-0 items-center gap-2 truncate">
                          <FiHeadphones className="shrink-0 text-[#a58c5c]" />
                          {song.category?.name ||
                            song.category?.title ||
                            "Wedding Music"}
                        </span>

                        <span className="shrink-0">
                          {formatDuration(song.duration)}
                        </span>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#eeeae2] pt-3">
                        <span
                          className={`text-xs font-semibold ${isLocked
                            ? "text-amber-700"
                            : isCurrent && isPlaying
                              ? "text-[#285c45]"
                              : "text-gray-400"
                            }`}
                        >
                          {isLocked
                            ? "Premium access required"
                            : isCurrent && isPlaying
                              ? "Now Playing"
                              : "Ready to play"}
                        </span>

                        <div className="flex items-center gap-3">
                          {(!isPremium || isPremiumUser) && (
                            <button
                              type="button"
                              onClick={() => handleDownload(song)}
                              disabled={downloadLoading[String(songId)]}
                              title="Download song"
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#285c45] transition hover:text-[#a58c5c] disabled:opacity-50"
                            >
                              {downloadLoading[String(songId)] ? (
                                <FiRefreshCw className="animate-spin" size={14} />
                              ) : (
                                <FiDownload size={15} />
                              )}

                              {downloadLoading[String(songId)]
                                ? "Downloading"
                                : "Download"}
                            </button>
                          )}

                          <button
                            onClick={() => handleRemoveFavorite(songId)}
                            disabled={removingId === songId}
                            className="text-xs font-medium text-gray-400 transition hover:text-red-500 disabled:opacity-50"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </section>

      {/* Premium popup */}
      <AnimatePresence>
        {showPremiumModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-5 backdrop-blur-sm"
            onClick={() => setShowPremiumModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              onClick={(event) => event.stopPropagation()}
              className="relative w-full max-w-md rounded-3xl bg-[#fffefa] p-8 text-center shadow-2xl"
            >
              <button
                onClick={() => setShowPremiumModal(false)}
                className="absolute right-5 top-5 text-gray-400 hover:text-gray-800"
              >
                <FiX size={22} />
              </button>

              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#f1e7d0]">
                <FiAward className="text-3xl text-[#a58c5c]" />
              </div>

              <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-[#a58c5c]">
                Exclusive collection
              </p>

              <h3 className="mt-2 text-2xl font-bold text-[#203b32]">
                Unlock Premium Music
              </h3>

              <p className="mt-3 text-sm leading-6 text-gray-500">
                This song is part of our premium collection.
                Subscribe to enjoy this and other exclusive wedding songs.
              </p>

              <Link
                href="/premium"
                className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#285c45] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#1d4835]"
              >
                Get Premium
                <FiArrowRight />
              </Link>

              <button
                onClick={() => setShowPremiumModal(false)}
                className="mt-4 text-sm font-medium text-gray-400 hover:text-gray-700"
              >
                Maybe later
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
