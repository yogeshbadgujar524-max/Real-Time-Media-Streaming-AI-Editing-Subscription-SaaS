
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import api from "@/lib/axios";
import { Suspense } from "react";

import {
  FiArrowLeft,
  FiMusic,
  FiPlay,
  FiLock,
  FiLoader,
  FiRefreshCw,
} from "react-icons/fi";

import categoryApi from "@/services/categoryApi";
import songApi from "@/services/songApi";
import { useMusic } from "@/context/MusicContext";
import { TbTimeDuration10 } from "react-icons/tb";

const fallbackImages = [
  "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1800&q=85",
  "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1800&q=85",
  "https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1800&q=85",
];

const getVideoArray = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.videos)) return response.videos;
  if (Array.isArray(response?.data?.videos)) return response.data.videos;
  return [];
};

const getSongArray = (response) => {
  if (Array.isArray(response)) return response;

  if (Array.isArray(response?.songs)) {
    return response.songs;
  }

  if (Array.isArray(response?.data?.songs)) {
    return response.data.songs;
  }

  if (Array.isArray(response?.data?.data?.songs)) {
    return response.data.data.songs;
  }

  return [];
};

const getVideoUrl = (video) => {
  if (video.youtubeUrl) {
    const url = video.youtubeUrl;

    const match = url.match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([^&?/]+)/
    );

    return match
      ? `https://www.youtube.com/embed/${match[1]}`
      : "";
  }

  if (video.videoFileId) {
    return `${API_BASE}/api/media/${video.videoFileId}`;
  }

  return "";
};

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || ""
).replace(/\/api\/?$/, "");

const getCategoryKey = (value) => {
  if (!value) return "";

  if (typeof value === "string") return value.toLowerCase();

  return (
    value.slug ||
    value._id ||
    value.id ||
    value.name ||
    ""
  ).toString().toLowerCase();
};

const getSongCategory = (song) => {
  return (
    song.category ||
    song.categoryId ||
    song.category_id ||
    song.categoryName ||
    song.categorySlug ||
    ""
  );
};

const getCover = (song, index) =>
  song.coverUrl ||
  song.coverImage ||
  song.image ||
  song.thumbnail ||
  fallbackImages[index % fallbackImages.length];

const getAudioId = (song) =>
  song.audioFileId ||
  song.audio ||
  song.audioId ||
  song.fileId ||
  song.mediaId;


function CategoryDetailContent() {
  const params = useParams();
  const slug = decodeURIComponent(params.slug || "");
  const { playSong, currentSong, isPlaying } = useMusic();

  const [category, setCategory] = useState(null);
  const [songs, setSongs] = useState([]);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [playingId, setPlayingId] = useState("");


  const loadCategory = async () => {
    if (!slug) return;

    setLoading(true);
    setError("");

    try {
      const [categoryResult, songResult, videoResult] = await Promise.all([
        categoryApi.getBySlug(slug),

        // Fetch songs belonging to this category directly.
        songApi.getAll({
          category: slug,
          page: 1,
          limit: 50,
        }),

        api
          .get("/videos", {
            params: {
              category: slug,
              page: 1,
              limit: 50,
            },
          })
          .catch((error) => {
            console.error(
              "Videos API error:",
              error.response?.data || error.message
            );
            return null;
          }),
      ]);

      const categoryData =
        categoryResult?.data?.data?.category ??
        categoryResult?.data?.category ??
        categoryResult?.data?.data ??
        categoryResult?.data ??
        categoryResult;

      setCategory(categoryData || null);

      // songApi.getAll() returns response.data.data.
      // The backend returns { songs, pagination }.
      const categorySongs = getSongArray(songResult);

      const embeddedSongs = getSongArray(categoryData?.songs);

      const categoryVideos = getVideoArray(videoResult?.data);

      console.log("Category:", categoryData);
      console.log("Category songs:", categorySongs);
      console.log("Videos:", categoryVideos);

      setSongs(
        categorySongs.length > 0
          ? categorySongs
          : embeddedSongs
      );

      setVideos(categoryVideos);
    } catch (err) {
      console.error(
        "Unable to load category:",
        err.response?.data || err
      );

      setError(
        "We couldn't load this collection. Please check the category route and try again."
      );
    } finally {
      setLoading(false);
    }
  };



  useEffect(() => {
    loadCategory();
    // The slug identifies the category to load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const title = category?.name || slug.replace(/-/g, " ");
  const description =
    category?.description ||
    "Discover music selected for this beautiful wedding celebration.";

  const heroImage = useMemo(
    () =>
      category?.coverImage ||
      category?.image ||
      category?.imageUrl ||
      fallbackImages[0],
    [category]
  );


  const associatedSongIds = useMemo(() => {
    return new Set(
      videos.flatMap((video) =>
        (Array.isArray(video.songs) ? video.songs : [])
          .map((song) => song?._id || song?.id)
          .filter(Boolean)
      )
    );
  }, [videos]);

  // Only show songs here that are not already attached to a video.
  const unassignedSongs = useMemo(() => {
    return songs.filter((song) => {
      const id = song._id || song.id;
      return !id || !associatedSongIds.has(id);
    });
  }, [songs, associatedSongIds]);

  const totalSongCount = useMemo(() => {
    const allIds = new Set();

    videos.forEach((video) => {
      (Array.isArray(video.songs) ? video.songs : []).forEach((song) => {
        const id = song?._id || song?.id;
        if (id) allIds.add(id);
      });
    });

    songs.forEach((song) => {
      const id = song._id || song.id;
      if (id) allIds.add(id);
    });

    return allIds.size;
  }, [videos, songs]);

  const handlePlay = async (song) => {
    const songId = song._id || song.id;

    try {
      setPlayingId(songId);

      await playSong({
        ...song,
        audioFileId: getAudioId(song),
      });
    } catch (err) {
      console.error("Unable to play song:", err);
    } finally {
      setPlayingId("");
    }
  };

  return (
    <main className="min-h-screen bg-[#FAF7EF]">
      {/* Category hero */}
      <section className="relative isolate flex min-h-[390px] items-end overflow-hidden bg-[#123D2A] px-5 pb-14 pt-24 text-white sm:min-h-[460px] sm:px-8 sm:pb-16">
        <div
          className="absolute inset-0 -z-10 bg-cover bg-center"
          style={{ backgroundImage: `url("${heroImage}")` }}
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#102F22]/95 via-[#102F22]/70 to-[#102F22]/25" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#102F22]/70 to-transparent" />

        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65 }}
          className="mx-auto w-full max-w-7xl"
        >
          <Link
            href="/categories"
            className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-white/80 transition hover:text-[#E8CC8D]"
          >
            <FiArrowLeft /> All categories
          </Link>

          <p className="mb-3 text-xs font-bold uppercase tracking-[3px] text-[#E8CC8D]">
            Wedding music collection
          </p>

          <h1 className="max-w-3xl text-4xl font-extrabold capitalize sm:text-6xl">
            {title}
          </h1>

          <p className="mt-5 max-w-xl text-sm leading-7 text-white/75 sm:text-base">
            {description}
          </p>

          <div className="mt-7 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white/90 backdrop-blur">
            <FiMusic />
            {totalSongCount} {totalSongCount === 1 ? "song" : "songs"} in this collection
          </div>
        </motion.div>
      </section>


      {/* Category Videos */}
      <section className="mx-auto max-w-7xl px-5 pt-14 sm:px-8">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[3px] text-[#A17A35]">
            Wedding video collection
          </p>

          <h2 className="mt-2 text-3xl font-extrabold text-[#174B30]">
            Videos in this collection
          </h2>

          <p className="mt-2 text-sm text-[#819084]">
            Explore wedding moments, performances and inspiration.
          </p>
        </div>

        {loading ? (
          <div className="py-10 text-center text-sm text-[#819084]">
            Loading videos...
          </div>
        ) : videos.length === 0 ? (
          <div className="rounded-2xl border border-[#E5E3D8] bg-white px-6 py-12 text-center">
            <FiPlay className="mx-auto mb-3 text-[#A17A35]" size={32} />

            <h3 className="font-bold text-[#174B30]">
              No videos available yet
            </h3>

            <p className="mt-2 text-sm text-[#829084]">
              Videos published under this category will appear here.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-2">
            {videos.map((video, index) => {
              const videoUrl = getVideoUrl(video);

              const thumbnail = video.thumbnailFileId
                ? `${API_BASE}/api/media/${video.thumbnailFileId}`
                : fallbackImages[index % fallbackImages.length];

              const premium = video.accessType === "premium";

              return (
                <motion.article
                  key={video._id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4 }}
                  className="overflow-hidden rounded-2xl border border-[#EAE7DD] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="relative aspect-video overflow-hidden bg-[#E9EBDD]">
                    {video.youtubeUrl && videoUrl ? (
                      <iframe
                        src={videoUrl}
                        title={video.title}
                        className="h-full w-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                      />
                    ) : video.videoFileId ? (
                      <video
                        controls
                        preload="metadata"
                        poster={thumbnail}
                        className="h-full w-full object-cover"
                      >
                        <source src={videoUrl} />
                        Your browser does not support video playback.
                      </video>
                    ) : (
                      <img
                        src={thumbnail}
                        alt={video.title}
                        className="h-full w-full object-cover"
                      />
                    )}

                    <span
                      className={`absolute left-3 top-3 rounded-full px-3 py-1 text-[10px] font-bold uppercase ${premium
                        ? "bg-[#F8EFD9] text-[#9A7029]"
                        : "bg-[#E7F3E8] text-[#16834B]"
                        }`}
                    >
                      {premium ? "Premium" : "Free"}
                    </span>
                  </div>

                  <div className="p-5">
                    <h3 className="text-lg font-bold text-[#174B30]">
                      {video.title}
                    </h3>

                    <p className="mt-2 line-clamp-3 text-sm leading-6 text-[#819084]">
                      {video.description || "Explore this wedding video collection."}
                    </p>

                    {/* Songs attached to this video */}
                    <div className="mt-6 border-t border-[#EAE7DD] pt-5">
                      <div className="mb-4 flex items-center justify-between">
                        <h4 className="flex items-center gap-2 font-bold text-[#174B30]">
                          <FiMusic className="text-[#A17A35]" />
                          Songs in this content
                        </h4>

                        <span className="rounded-full bg-[#E8F2E8] px-3 py-1 text-xs font-bold text-[#087C43]">
                          {Array.isArray(video.songs) ? video.songs.length : 0} songs
                        </span>
                      </div>

                      {!Array.isArray(video.songs) || video.songs.length === 0 ? (
                        <p className="rounded-xl bg-[#FAF7EF] px-4 py-5 text-center text-sm text-[#819084]">
                          No songs have been added to this content yet.
                        </p>
                      ) : (
                        <div className="space-y-3">
                          {video.songs.map((song, songIndex) => {
                            const songId = song._id || song.id || `song-${songIndex}`;

                            const isCurrent =
                              currentSong?._id === songId ||
                              currentSong?.id === songId;

                            const active = isCurrent && isPlaying;

                            const premium = song.accessType === "premium";

                            return (
                              <div
                                key={songId}
                                className="flex items-center gap-3 rounded-xl border border-[#EAE7DD] bg-[#FAF7EF] p-3"
                              >
                                <img
                                  src={getCover(song, songIndex)}
                                  alt={song.title || "Song cover"}
                                  className="h-12 w-12 shrink-0 rounded-lg object-cover"
                                  loading="lazy"
                                />

                                <div className="min-w-0 flex-1">
                                  <h5 className="truncate text-sm font-bold text-[#174B30]">
                                    {song.title || "Untitled song"}
                                  </h5>

                                  <p className="mt-1 truncate text-sm font-bold text-gray-500">
                                    {song.artist || "Wedding collection"}
                                  </p>

                                   <p className="mt-1 truncate text-xs text-[#819084]">
                                    {song.description || "Wedding collection"}
                                  </p>

                                  <span
                                    className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[9px] font-bold uppercase ${premium
                                      ? "bg-[#F8EFD9] text-[#9A7029]"
                                      : "bg-[#E7F3E8] text-[#16834B]"
                                      }`}
                                  >
                                    {premium ? "Premium" : "Free"}
                                  </span>
                                </div>

                                <div className="text-xs text-[#6f5061]">
                                  <TbTimeDuration10 size={15}/>
                                  <p>{song.duration}</p>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => handlePlay(song)}
                                  disabled={playingId === songId || !getAudioId(song)}
                                  aria-label={`Play ${song.title || "song"}`}
                                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E8F2E8] text-[#087C43] transition hover:bg-[#087C43] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  {playingId === songId ? (
                                    <FiLoader className="animate-spin" size={16} />
                                  ) : active ? (
                                    <FiMusic size={17} />
                                  ) : (
                                    <FiPlay size={17} />
                                  )}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </section>

      {/* Songs */}
      {/* <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-16">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[3px] text-[#A17A35]">
            Curated for the occasion
          </p>
          <h2 className="mt-2 text-3xl font-extrabold text-[#174B30]">
            Other songs in this collection
          </h2>
        </div>

        {loading ? (
          <div className="flex min-h-56 items-center justify-center gap-3 text-[#55735D]">
            <FiLoader className="animate-spin" size={22} />
            <span className="text-sm font-medium">Loading songs...</span>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-100 bg-white p-8 text-center">
            <p className="text-sm text-red-600">{error}</p>
            <button
              onClick={loadCategory}
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#174B30] px-5 py-2.5 text-sm font-semibold text-white"
            >
              <FiRefreshCw /> Try again
            </button>
          </div>
        ) : unassignedSongs.length === 0 ? (
          <div className="rounded-2xl border border-[#E5E3D8] bg-white px-6 py-12 text-center">
            <FiMusic className="mx-auto mb-3 text-[#A17A35]" size={32} />

            <h3 className="font-bold text-[#174B30]">
              All songs are organized
            </h3>

            <p className="mt-2 text-sm text-[#829084]">
              Songs assigned to videos are displayed inside their respective content above.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {unassignedSongs.map((song, index) => {
              const id = song._id || song.id || `song-${index}`;
              const isCurrent = currentSong?._id === id || currentSong?.id === id;
              const active = isCurrent && isPlaying;
              const premium =
                song.isPremium === true ||
                song.isPremium === "true" ||
                song.accessType === "premium" ||
                song.type === "premium";

              return (
                <motion.article
                  key={id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.35, delay: (index % 3) * 0.05 }}
                  className="group flex items-center gap-4 rounded-2xl border border-[#EAE7DD] bg-white p-3 shadow-[0_6px_22px_rgba(23,75,48,0.04)] transition hover:-translate-y-1 hover:shadow-[0_12px_30px_rgba(23,75,48,0.09)]"
                >
                  <div className="relative h-[76px] w-[76px] shrink-0 overflow-hidden rounded-xl bg-[#E9EBDD]">
                    <img
                      src={getCover(song, index)}
                      alt={song.title || "Song cover"}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                    />

                    <div className="absolute inset-0 flex items-center justify-center bg-black/25 opacity-0 transition group-hover:opacity-100">
                      <FiPlay className="text-white" size={23} />
                    </div>
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-bold text-[#174B30]">
                      {song.title || song.name || "Untitled song"}
                    </h3>

                    <p className="mt-1 truncate text-xs text-[#819084]">
                      {song.artist || song.singer || "Wedding collection"}
                    </p>

                    <div className="mt-2 flex items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${premium
                          ? "bg-[#F8EFD9] text-[#9A7029]"
                          : "bg-[#E7F3E8] text-[#16834B]"
                          }`}
                      >
                        {premium ? "Premium" : "Free"}
                      </span>

                      {premium && (
                        <FiLock className="text-[#B28B45]" size={12} />
                      )}

                      {song.duration && (
                        <span className="text-[11px] text-[#9AA49A]">
                          {song.duration}
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handlePlay(song)}
                    disabled={playingId === id || !getAudioId(song)}
                    aria-label={`Play ${song.title || song.name || "song"}`}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#E8F2E8] text-[#087C43] transition hover:bg-[#009B4D] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {playingId === id ? (
                      <FiLoader className="animate-spin" size={18} />
                    ) : (
                      <FiPlay size={18} />
                    )}
                  </button>
                </motion.article>
              );
            })}
          </div>
        )}
      </section> */}

      <section className="px-5 pb-16 sm:px-8 mt-10">
        <div className="mx-auto max-w-7xl rounded-[26px] bg-[#E9EBDD] px-6 py-10 text-center sm:px-12">
          <p className="text-xs font-bold uppercase tracking-[3px] text-[#A17A35]">
            Keep exploring
          </p>
          <h2 className="mt-3 text-2xl font-extrabold text-[#174B30]">
            Find music for every moment.
          </h2>
          <Link
            href="/categories"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#087C43] px-6 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#066638]"
          >
            Browse all categories <FiArrowLeft />
          </Link>
        </div>
      </section>
    </main>
  );
}

export default function CategoryDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <p>Loading category...</p>
        </div>
      }
    >
      <CategoryDetailContent />
    </Suspense>
  );
}
