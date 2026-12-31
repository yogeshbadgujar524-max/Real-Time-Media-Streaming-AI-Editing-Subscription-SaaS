
"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";

import {
  FiMusic,
  FiSearch,
  FiPlay,
  FiPause,
  FiLock,
  FiClock,
  FiChevronLeft,
  FiChevronRight,
  FiRefreshCw,
  FiHeart,
  FiDownload
} from "react-icons/fi";

import songApi from "@/services/songApi";
import { useMusic } from "@/context/MusicContext";

import {toast} from "react-hot-toast";
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";

const API_ORIGIN = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

const mediaUrl = (id) => {
  if (!id) return null;
  return `${API_ORIGIN}/api/media/${id}`;
};

const formatDuration = (seconds = 0) => {
  if (!Number.isFinite(Number(seconds)) || Number(seconds) <= 0) {
    return "--:--";
  }

  const minutes = Math.floor(Number(seconds) / 60);
  const remainingSeconds = Math.floor(Number(seconds) % 60);

  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
};

const getSongsFromResponse = (result) => {
  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.songs)) return result.songs;
  if (Array.isArray(result?.data?.songs)) return result.data.songs;
  if (Array.isArray(result?.data)) return result.data;

  return [];
};

const getPagination = (result) => {
  return (
    result?.pagination ||
    result?.data?.pagination ||
    {
      page: 1,
      totalPages: 1,
      total: 0,
    }
  );
};

export default function PublicSongsPage() {

  const { user } = useAuth()
  const {
    currentSong,
    isPlaying,
    playSong,
    togglePlayback,
    checkingAccess,
  } = useMusic();

  const [songs, setSongs] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });

  const [page, setPage] = useState(1);
  const [accessFilter, setAccessFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [favoriteIds, setFavoriteIds] = useState([]);
  const [favoriteLoading, setFavoriteLoading] = useState({});

  const [subscription, setSubscription] = useState(null);
  const [downloadLoading, setDownloadLoading] = useState({});

  const loadSongs = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = {
        page,
        limit: 12,
      };

      if (accessFilter !== "all") {
        params.accessType = accessFilter;
      }

      if (search.trim()) {
        params.search = search.trim();
      }

      const result = await songApi.getAll(params);

      const receivedSongs = getSongsFromResponse(result);

      // This page is exclusively for standalone library songs.
      // Category songs belong on their respective category pages.
      const librarySongs = receivedSongs.filter(
        (song) => song.songType === "library"
      );

      setSongs(librarySongs);
      setPagination(getPagination(result));
    } catch (err) {
      console.error("Failed to load songs:", err);

      setSongs([]);
      setError(
        err?.response?.data?.message ||
        "Unable to load songs. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [page, accessFilter, search]);


  const fetchFavorites = useCallback(async () => {
    if (!user) {
      setFavoriteIds([]);
      return;
    }

    try {
      const response = await api.get("/favorites");
      const body = response?.data;

      // ApiResponse may expose the payload under message or data.
      const payload = body?.message ?? body?.data;

      const favorites =
        payload?.favorites ||
        payload?.data?.favorites ||
        body?.message?.favorites ||
        body?.data?.favorites ||
        [];

      const ids = favorites
        .map((item) => {
          const song = item.song || item.songId || item;
          return String(song?._id || song?.id || "");
        })
        .filter(Boolean);

      setFavoriteIds(ids);
    } catch (error) {
      console.error("Failed to load favorites:", error);
    }
  }, [user]);

  useEffect(() => {
    loadSongs();
  }, [loadSongs]);


  useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites]);


  const handleFilterChange = (filter) => {
    setAccessFilter(filter);
    setPage(1);
  };

  const handleSearchChange = (event) => {
    setSearch(event.target.value);
    setPage(1);
  };

  const handleToggleFavorite = async (songId) => {
    if (!user) {
      toast.error("Please login to add favorites.");
      return;
    }

    const id = String(songId);

    if (!id || favoriteLoading[id]) return;

    const isFavorite = favoriteIds.includes(id);

    try {
      setFavoriteLoading((prev) => ({
        ...prev,
        [id]: true,
      }));

      if (isFavorite) {
        await api.delete("/favorites", {
          data: { songId: id },
        });

        setFavoriteIds((prev) =>
          prev.filter((favoriteId) => favoriteId !== id)
        );

        toast.success("Removed from favorites");
      } else {
        await api.post("/favorites", { songId: id });

        setFavoriteIds((prev) =>
          prev.includes(id) ? prev : [...prev, id]
        );

        toast.success("Added to favorites");
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
        "Unable to update favorites."
      );
    } finally {
      setFavoriteLoading((prev) => ({
        ...prev,
        [id]: false,
      }));
    }
  };

  const handlePlay = async (song) => {
    // Prevent unauthenticated visitors from playing any song.
    if (!user) {
      toast.error("Please login first to listen to songs.", {
        duration: 3000,
      });
      return;
    }

    if (!song?.audioFileId) {
      toast.error("Audio file is not available.");
      return;
    }

    const songId = song._id || song.id;

    // Toggle the currently selected song.
    if (
      currentSong &&
      (currentSong._id || currentSong.id) === songId
    ) {
      await togglePlayback();
      return;
    }

    // MusicContext continues checking premium subscription access.
    await playSong({
      ...song,
      audioFileId: song.audioFileId,
    });
  };

  const isCurrentSong = (song) => {
    if (!currentSong) return false;

    return (
      (currentSong._id || currentSong.id) ===
      (song._id || song.id)
    );
  };

  const hasPreviousPage = page > 1;
  const hasNextPage = page < (pagination.totalPages || 1);


  // Access Checking Song 
  const isPremiumUser =
    subscription?.status === "active" &&
    subscription?.endDate &&
    new Date(subscription.endDate).getTime() > Date.now();

  const fetchSubscription = useCallback(async () => {
    if (!user) {
      setSubscription(null);
      return;
    }

    try {
      const response = await api.get("/subscriptions/me");
      const body = response?.data;

      const candidates = [
        body?.message?.subscription,
        body?.data?.subscription,
        body?.message,
        body?.data,
      ];

      const currentSubscription = candidates.find(
        (item) =>
          item &&
          typeof item === "object" &&
          item.status
      );

      setSubscription(currentSubscription || null);
    } catch (error) {
      console.error("Subscription fetch error:", error);
      setSubscription(null);
    }
  }, [user]);

  useEffect(() => {
    fetchSubscription();
  }, [fetchSubscription]);


  // Handle Download Button
  const handleDownload = async (song) => {
    const songId = String(song._id || song.id);
    const audioId =
      typeof song.audioFileId === "string"
        ? song.audioFileId
        : song.audioFileId?._id || song.audioFileId?.id;

    if (!audioId) {
      toast.error("Audio file is not available.");
      return;
    }

    
    const premium = song.accessType === "premium";
    
    if (premium && !isPremiumUser) {
      toast.error("An active premium membership is required.");
      return;
    }

    if(!user){
      alert("For the download songs please login..!")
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
      console.error("Song download error:", error);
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

  return (
    <main className="min-h-screen bg-[#FAF5E9] pb-32">



      {/* Songs section */}
      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">

        {/* Section heading */}
        <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-[#009B4D]">
              Find your sound
            </p>

            <h2 className="font-serif text-3xl text-[#174B30] sm:text-4xl">
              Explore Songs
            </h2>

            <p className="mt-2 text-sm text-[#718276]">
              Music selected for your special moments.
            </p>
          </div>

          <div className="text-sm text-[#718276]">
            {loading ? (
              "Loading collection..."
            ) : (
              <>
                <span className="font-semibold text-[#174B30]">
                  {pagination.total ?? songs.length}
                </span>{" "}
                songs available
              </>
            )}
          </div>
        </div>

        {/* Search and filters */}
        <div className="mb-9 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

          {/* Search */}
          <div className="relative w-full lg:max-w-md">
            <FiSearch
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#829487]"
              size={18}
            />

            <input
              type="search"
              value={search}
              onChange={handleSearchChange}
              placeholder="Search songs or artists..."
              className="h-12 w-full rounded-full border border-[#DCE5D8] bg-white pl-11 pr-5 text-sm text-[#174B30] outline-none transition placeholder:text-[#9BA99D] focus:border-[#009B4D] focus:ring-4 focus:ring-[#009B4D]/10"
            />
          </div>

          {/* Access filters */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { label: "All Songs", value: "all" },
              { label: "Free", value: "free" },
              { label: "Premium", value: "premium" },
            ].map((filter) => (
              <button
                key={filter.value}
                type="button"
                onClick={() => handleFilterChange(filter.value)}
                className={`rounded-full px-5 py-2.5 text-xs font-bold transition ${accessFilter === filter.value
                  ? "bg-[#174B30] text-white shadow-lg shadow-[#174B30]/15"
                  : "border border-[#DCE5D8] bg-white text-[#54715C] hover:border-[#009B4D] hover:text-[#009B4D]"
                  }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse overflow-hidden rounded-2xl border border-[#E4E9DF] bg-white p-3"
              >
                <div className="aspect-square rounded-xl bg-[#E8EEE5]" />
                <div className="mt-4 h-4 w-3/4 rounded bg-[#E8EEE5]" />
                <div className="mt-3 h-3 w-1/2 rounded bg-[#E8EEE5]" />
                <div className="mt-5 h-10 rounded-full bg-[#E8EEE5]" />
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-3xl border border-red-200 bg-white px-6 py-14 text-center">
            <p className="text-sm text-red-600">{error}</p>

            <button
              type="button"
              onClick={loadSongs}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#174B30] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#009B4D]"
            >
              <FiRefreshCw />
              Try Again
            </button>
          </div>
        )}

        {/* Song cards */}
        {!loading && !error && songs.length > 0 && (
          <motion.div
            layout
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {songs.map((song, index) => {
              const active = isCurrentSong(song);
              const premium = song.accessType === "premium";
              const coverId = song.coverFileId;

              return (
                <motion.article
                  layout
                  key={song._id || song.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.4,
                    delay: Math.min(index * 0.04, 0.25),
                  }}
                  className="group overflow-hidden rounded-2xl border border-[#E3E9DF] bg-white p-3 shadow-[0_5px_25px_rgba(23,75,48,0.04)] transition duration-300 hover:-translate-y-1 hover:border-[#B9D5BF] hover:shadow-[0_15px_40px_rgba(23,75,48,0.10)]"
                >

                  {/* Cover */}
                  <div className="relative aspect-square overflow-hidden rounded-xl bg-[#E5EDE2]">

                    {coverId ? (
                      <Image
                        src={mediaUrl(coverId)}
                        alt={song.title || "Song cover"}
                        fill
                        unoptimized
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="object-cover transition duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#E4EDE1] to-[#C9DCCB] text-[#009B4D]">
                        <FiMusic size={55} />
                      </div>
                    )}


                    {/* Dark overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10 opacity-70 transition group-hover:opacity-90" />

                    {/* Access badge */}
                    <div className="absolute left-3 top-3">
                      {premium ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E4CE9B]/50 bg-[#253F30]/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#E9D09A] backdrop-blur-md">
                          <FiLock size={11} />
                          Premium
                        </span>
                      ) : (
                        <span className="rounded-full border border-white/30 bg-white/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#16834B] backdrop-blur-md">
                          Free
                        </span>
                      )}
                    </div>

                    {/* Favorite Button */}
                    <button
                      type="button"
                      onClick={() =>
                        handleToggleFavorite(String(song._id || song.id))
                      }
                      disabled={favoriteLoading[String(song._id || song.id)]}
                      aria-label={
                        favoriteIds.includes(String(song._id || song.id))
                          ? "Remove from favorites"
                          : "Add to favorites"
                      }
                      title={
                        favoriteIds.includes(String(song._id || song.id))
                          ? "Remove from favorites"
                          : "Add to favorites"
                      }
                      className={`absolute right-3 top-3 z-20 grid h-10 w-10 place-items-center rounded-full border backdrop-blur-md transition-all duration-300 hover:scale-110 disabled:opacity-50 ${favoriteIds.includes(String(song._id || song.id))
                        ? "border-red-300 bg-white text-red-500"
                        : "border-white/40 bg-black/40 text-white hover:bg-white hover:text-red-500"
                        }`}
                    >
                      <FiHeart
                        size={19}
                        className={
                          favoriteIds.includes(String(song._id || song.id))
                            ? "fill-current"
                            : ""
                        }
                      />
                    </button>

                    {/* Duration */}
                    <div className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-medium text-white backdrop-blur-md">
                      <FiClock size={11} />
                      {formatDuration(song.duration)}
                    </div>

                    {/* Play overlay */}
                    <button
                      type="button"
                      onClick={() => handlePlay(song)}
                      disabled={checkingAccess}
                      aria-label={
                        active && isPlaying
                          ? `Pause ${song.title}`
                          : `Play ${song.title}`
                      }
                      className="absolute inset-0 flex items-center justify-center opacity-0 transition duration-300 group-hover:opacity-100 focus:opacity-100 disabled:cursor-wait"
                    >
                      <span className="grid h-14 w-14 place-items-center rounded-full border border-white/40 bg-[#009B4D] text-white shadow-xl transition hover:scale-110">
                        {active && isPlaying ? (
                          <FiPause size={23} />
                        ) : (
                          <FiPlay size={23} className="ml-1" />
                        )}
                      </span>
                    </button>


                    {/* Active playback indicator */}
                    {active && isPlaying && (
                      <div className="absolute bottom-3 left-3 flex items-center gap-1 rounded-full bg-[#009B4D] px-2.5 py-1 text-[10px] font-semibold text-white">
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                        Now Playing
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <div className="px-1 pb-1 pt-4">
                    <h3 className="truncate text-base font-bold text-[#174B30]">
                      {song.title}
                    </h3>

                    <p className="mt-1 truncate text-sm text-[#829187]">
                      {song.artist || "Unknown Artist"}
                    </p>

                    {/* Play button */}
                    <button
                      type="button"
                      onClick={() => handlePlay(song)}
                      disabled={checkingAccess}
                      className={`mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-full text-xs font-bold transition disabled:cursor-wait disabled:opacity-60 ${active && isPlaying
                        ? "bg-[#E5F1E7] text-[#16834B]"
                        : "bg-[#174B30] text-white hover:bg-[#009B4D]"
                        }`}
                    >
                      {active && isPlaying ? (
                        <>
                          <FiPause size={15} />
                          Pause Song
                        </>
                      ) : checkingAccess ? (
                        <>
                          <FiRefreshCw className="animate-spin" size={14} />
                          Checking Access...
                        </>
                      ) : premium ? (
                        <>
                          <FiLock size={14} />
                          Play Premium Song
                        </>
                      ) : (
                        <>
                          <FiPlay size={14} />
                          Play Song
                        </>
                      )}
                    </button>

                    {(!premium || isPremiumUser) && (
                      <button
                        type="button"
                        onClick={() => handleDownload(song)}
                        disabled={downloadLoading[String(song._id || song.id)]}
                        className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-full border border-[#DCE5D8] bg-white text-xs font-bold text-[#174B30] transition hover:border-[#009B4D] hover:bg-[#EAF4EA] disabled:cursor-wait disabled:opacity-60"
                      >
                        {downloadLoading[String(song._id || song.id)] ? (
                          <>
                            <FiRefreshCw className="animate-spin" size={14} />
                            Downloading...
                          </>
                        ) : (
                          <>
                            <FiDownload size={15} />
                            Download Song
                          </>
                        )}
                      </button>
                    )}

                  </div>
                </motion.article>
              );
            })}
          </motion.div>
        )}

        {/* Empty state */}
        {!loading && !error && songs.length === 0 && (
          <div className="rounded-3xl border border-dashed border-[#C9D9C8] bg-white/70 px-6 py-20 text-center">
            <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-2xl bg-[#E5F0E4] text-[#009B4D]">
              <FiMusic size={30} />
            </div>

            <h3 className="font-serif text-2xl text-[#174B30]">
              No Songs Found
            </h3>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#829187]">
              {search || accessFilter !== "all"
                ? "We couldn't find songs matching your search or selected filter."
                : "There are no published standalone songs available right now. Please check back soon."}
            </p>

            {(search || accessFilter !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setAccessFilter("all");
                  setPage(1);
                }}
                className="mt-6 rounded-full bg-[#174B30] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#009B4D]"
              >
                Clear Filters
              </button>
            )}
          </div>
        )}

        {/* Pagination */}
        {!loading &&
          !error &&
          songs.length > 0 &&
          (pagination.totalPages || 1) > 1 && (
            <div className="mt-12 flex items-center justify-center gap-5">
              <button
                type="button"
                disabled={!hasPreviousPage}
                onClick={() => setPage((previous) => previous - 1)}
                className="grid h-11 w-11 place-items-center rounded-full border border-[#DCE5D8] bg-white text-[#174B30] transition hover:border-[#009B4D] hover:text-[#009B4D] disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Previous page"
              >
                <FiChevronLeft size={20} />
              </button>

              <span className="text-sm font-medium text-[#718276]">
                Page{" "}
                <span className="font-bold text-[#174B30]">
                  {page}
                </span>{" "}
                of{" "}
                <span className="font-bold text-[#174B30]">
                  {pagination.totalPages}
                </span>
              </span>

              <button
                type="button"
                disabled={!hasNextPage}
                onClick={() => setPage((previous) => previous + 1)}
                className="grid h-11 w-11 place-items-center rounded-full border border-[#DCE5D8] bg-white text-[#174B30] transition hover:border-[#009B4D] hover:text-[#009B4D] disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Next page"
              >
                <FiChevronRight size={20} />
              </button>
            </div>
          )}
      </section>
    </main>
  );
}
