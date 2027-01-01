
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiArrowRight,
  FiArrowUpRight,
  FiHeart,
  FiPlay,
  FiPause,
  FiMusic,
  FiCamera,
  FiCheck,
  FiChevronDown,
  FiChevronUp,
  FiStar,
  FiHeadphones,
  FiInstagram,
  FiFacebook,
  FiYoutube,
  FiMail,
  FiMenu,
  FiX,
} from "react-icons/fi";

import songApi from "@/services/songApi";
import categoryApi from "@/services/categoryApi";
import { useMusic } from "@/context/MusicContext";
import Footer from "@/components/layout/Footer";

/* -------------------------------------------------------
   FALLBACK CONTENT
------------------------------------------------------- */

const fallbackCategories = [
  {
    _id: "haldi",
    name: "Haldi",
    slug: "haldi",
    description: "Sunshine, turmeric and happy memories",
    image:
      "https://images.unsplash.com/photo-1519741497674-611481863552?w=700",
  },
  {
    _id: "sangeet",
    name: "Sangeet",
    slug: "sangeet",
    description: "Music, dance and unforgettable nights",
    image:
      "https://images.unsplash.com/photo-1507504031003-b417219a0fde?w=700",
  },
  {
    _id: "prewedding",
    name: "Pre Wedding",
    slug: "prewedding",
    description: "Beautiful stories before the big day",
    image:
      "https://images.unsplash.com/photo-1532712938310-34cb3982ef74?w=700",
  },
  {
    _id: "engagement",
    name: "Engagement",
    slug: "engagement",
    description: "The beginning of forever",
    image:
      "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=700",
  },
  {
    _id: "wedding",
    name: "Wedding",
    slug: "wedding",
    description: "A celebration of love",
    image:
      "https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=700",
  },
  {
    _id: "mehendi",
    name: "Mehendi",
    slug: "mehendi",
    description: "Colourful traditions and joyful moments",
    image:
      "https://images.unsplash.com/photo-1519741497674-611481863552?w=700",
  },
];

const testimonials = [
  {
    name: "Priya Sharma",
    role: "Bride",
    quote:
      "The songs made our wedding feel even more magical. Every moment had the perfect soundtrack.",
    initials: "PS",
  },
  {
    name: "Rahul & Sneha",
    role: "Wedding Couple",
    quote:
      "We found beautiful music for our Sangeet and Pre-Wedding videos. Absolutely loved the experience!",
    initials: "RS",
  },
  {
    name: "Ananya Mehta",
    role: "Wedding Photographer",
    quote:
      "A wonderful collection of music and inspiration. It has become part of my creative workflow.",
    initials: "AM",
  },
];

const faqs = [
  {
    question: "What is Rhythm & Frames?",
    answer:
      "Rhythm & Frames is a wedding music and photography platform where you can discover music, explore wedding inspiration and enjoy beautiful memories.",
  },
  {
    question: "Can I listen to songs for free?",
    answer:
      "Yes. You can explore and listen to songs marked as free. Premium songs require an active premium subscription.",
  },
  {
    question: "What does the Premium membership include?",
    answer:
      "Premium membership provides access to premium music and other exclusive features offered by the platform. Available features depend on your subscription plan.",
  },
  {
    question: "Can I save my favourite songs?",
    answer:
      "Yes. Logged-in users can save songs to their favourites and revisit them later.",
  },
  {
    question: "How can I contact the team?",
    answer:
      "You can contact us through the Contact page or use the email link in the footer.",
  },
];

/* -------------------------------------------------------
   ANIMATION SETTINGS
------------------------------------------------------- */

const reveal = {
  hidden: { opacity: 0, y: 35 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: "easeOut" },
  },
};

const stagger = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.12 },
  },
};

/* -------------------------------------------------------
   HELPERS
------------------------------------------------------- */

function getSongId(song) {
  return song?._id || song?.id;
}


function getFavoriteIds(response) {
  const items = Array.isArray(response)
    ? response
    : response?.favorites ||
    response?.songs ||
    response?.items ||
    response?.data?.favorites ||
    response?.data?.songs ||
    [];

  return items
    .map((item) => {
      const value =
        item?.songId ??
        item?.song?._id ??
        item?.song ??
        item?._id ??
        item?.id;

      if (value && typeof value === "object") {
        return value._id || value.id || null;
      }

      return value || null;
    })
    .filter(Boolean)
    .map(String);
}


function getSongTitle(song) {
  return song?.title || song?.name || "Untitled Song";
}

function getSongArtist(song) {
  return song?.artist?.name || song?.artist || song?.singer || "Unknown Artist";
}

function getSongCover(song) {
  return (
    song?.coverUrl ||
    song?.coverImage ||
    song?.thumbnail ||
    song?.cover ||
    ""
  );
}

function isPremiumSong(song) {
  return (
    song?.isPremium === true ||
    song?.type === "premium" ||
    song?.accessType === "premium"
  );
}

/* -------------------------------------------------------
   SECTION HEADING
------------------------------------------------------- */

function SectionHeading({
  eyebrow,
  title,
  description,
  light = false,
}) {
  return (
    <motion.div
      variants={reveal}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      className="mb-12 text-center"
    >
      <p
        className={`mb-3 text-xs font-bold uppercase tracking-[0.3em] ${light ? "text-[#C7E7CC]" : "text-[#009B4D]"
          }`}
      >
        {eyebrow}
      </p>

      <h2
        className={`font-serif text-4xl font-semibold leading-tight sm:text-5xl lg:text-6xl ${light ? "text-white" : "text-[#174B30]"
          }`}
      >
        {title}
      </h2>

      {description && (
        <p
          className={`mx-auto mt-4 max-w-2xl text-sm leading-7 sm:text-base ${light ? "text-white/70" : "text-[#718276]"
            }`}
        >
          {description}
        </p>
      )}
    </motion.div>
  );
}

/* -------------------------------------------------------
   MAIN HOMEPAGE
------------------------------------------------------- */

export default function HomePage() {
  const {
    playSong,
    currentSong,
    isPlaying,
    togglePlayback,
  } = useMusic();

  const [songs, setSongs] = useState([]);
  const [categories, setCategories] = useState(fallbackCategories);
  const [favorites, setFavorites] = useState([]);
  const [openFaq, setOpenFaq] = useState(0);
  const [loadingSongs, setLoadingSongs] = useState(true);
  const [favoriteLoading, setFavoriteLoading] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [premiumMessage, setPremiumMessage] = useState("");

  /* Load featured songs and categories */

  useEffect(() => {
    let active = true;

    async function loadHomepage() {
      const [songResult, categoryResult, favoriteResult] =
        await Promise.allSettled([
          songApi.getFeatured(),
          categoryApi.getAll(),
          songApi.getFavorites(),
        ]);

      if (!active) return;

      if (songResult.status === "fulfilled") {
        const data = songResult.value;
        setSongs(Array.isArray(data) ? data : data?.songs || []);
      } else {
        console.error("Featured songs error:", songResult.reason);
      }

      if (categoryResult.status === "fulfilled") {
        const data = categoryResult.value;
        const items = Array.isArray(data)
          ? data
          : data?.categories || [];

        setCategories(items);
      } else {
        console.error("Categories error:", categoryResult.reason);
      }

      if (favoriteResult.status === "fulfilled") {
        setFavorites(getFavoriteIds(favoriteResult.value));
      } else if (favoriteResult.reason?.response?.status !== 401) {
        console.error(
          "Favorites loading error:",
          favoriteResult.reason
        );
      }

      setLoadingSongs(false);
    }

    loadHomepage();

    return () => {
      active = false;
    };
  }, []);

  /* Toggle favourite */

  async function handleFavorite(song) {
    const id = getSongId(song);

    if (!id) return;

    const songId = String(id);
    const alreadyFavorite = favorites.includes(songId);

    setFavoriteLoading(songId);

    try {
      if (alreadyFavorite) {
        await songApi.removeFavorite(songId);

        setFavorites((previous) =>
          previous.filter((item) => item !== songId)
        );
      } else {
        await songApi.addFavorite(songId);

        setFavorites((previous) =>
          previous.includes(songId)
            ? previous
            : [...previous, songId]
        );
      }
    } catch (error) {
      console.error("Favorite action failed:", error);

      if (error?.response?.status === 401) {
        window.location.href = "/login";
      } else {
        alert(
          error?.response?.data?.message ||
          "Unable to update favourite. Please try again."
        );
      }
    } finally {
      setFavoriteLoading("");
    }
  }

  function handlePlay(song) {
    if (isPremiumSong(song)) {
      setPremiumMessage(
        "This is a premium song. Please subscribe to access it."
      );
      return;
    }

    playSong({
      ...song,
      title: getSongTitle(song),
      artist: getSongArtist(song),
      audioFileId:
        song?.audioFileId ||
        song?.audio?.fileId ||
        song?.audioId,
      coverFileId:
        song?.coverFileId ||
        song?.cover?.fileId,
    });
  }

  return (
    <main className="overflow-hidden bg-[#FAF8F1] text-[#174B30]">

      {/* =================================================
          HERO
      ================================================= */}

      <section className="relative flex min-h-[690px] items-center overflow-hidden bg-[#153D29] sm:min-h-[780px]">

        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=2200&q=90')",
          }}
        />

        <div className="absolute inset-0 bg-gradient-to-r from-[#102D20]/95 via-[#102D20]/65 to-[#102D20]/15" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#102D20]/70 via-transparent to-black/10" />

        <div className="absolute -left-32 top-20 h-80 w-80 rounded-full bg-[#009B4D]/20 blur-[100px]" />
        <div className="absolute -right-32 bottom-10 h-96 w-96 rounded-full bg-[#C9A96E]/20 blur-[100px]" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-24 pt-36 sm:px-8 lg:px-12">

          <motion.div
            initial="hidden"
            animate="visible"
            variants={stagger}
            className="max-w-3xl"
          >
            <motion.div variants={reveal}>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 py-2 text-[10px] font-semibold uppercase tracking-[0.28em] text-white backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-[#A5D6A7]" />
                Music • Photography • Memories
              </span>
            </motion.div>

            <motion.h1
              variants={reveal}
              className="mt-8 font-serif text-5xl font-semibold leading-[1.08] tracking-tight text-white sm:text-7xl lg:text-[88px]"
            >
              Every Love Story
              <br />
              Deserves Its
              <br />
              <span className="italic text-[#DCC397]">
                Own Rhythm.
              </span>
            </motion.h1>

            <motion.p
              variants={reveal}
              className="mt-7 max-w-xl text-sm leading-8 text-white/80 sm:text-lg"
            >
              Discover beautiful wedding melodies, capture unforgettable
              moments and celebrate every chapter of your love story.
            </motion.p>

            <motion.div
              variants={reveal}
              className="mt-10 flex flex-wrap gap-4"
            >
              <Link
                href="/songs"
                className="group inline-flex items-center gap-3 rounded-full bg-[#009B4D] px-7 py-4 text-sm font-bold text-white shadow-xl shadow-black/20 transition hover:-translate-y-1 hover:bg-[#007C3D]"
              >
                Explore Music
                <FiArrowRight className="transition group-hover:translate-x-1" />
              </Link>

              <Link
                href="/categories"
                className="inline-flex items-center gap-3 rounded-full border border-white/60 bg-white/10 px-7 py-4 text-sm font-bold text-white backdrop-blur-md transition hover:bg-white hover:text-[#174B30]"
              >
                Explore Weddings
                <FiArrowUpRight />
              </Link>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 0.8 }}
            className="mt-20 flex flex-wrap items-center gap-8 border-t border-white/20 pt-7 text-white/75"
          >
            <div>
              <p className="font-serif text-3xl text-white">100+</p>
              <p className="mt-1 text-[10px] uppercase tracking-widest">
                Beautiful moments
              </p>
            </div>

            <div className="h-10 w-px bg-white/20" />

            <div>
              <p className="font-serif text-3xl text-white">Music</p>
              <p className="mt-1 text-[10px] uppercase tracking-widest">
                For every celebration
              </p>
            </div>

            <div className="h-10 w-px bg-white/20" />

            <div>
              <p className="font-serif text-3xl text-white">Memories</p>
              <p className="mt-1 text-[10px] uppercase tracking-widest">
                Made to last forever
              </p>
            </div>
          </motion.div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-[#FAF8F1] to-transparent" />
      </section>

      {/* =================================================
          FEATURED MUSIC
      ================================================= */}

      <section id="featured-songs" className="px-5 py-24 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl">

          <SectionHeading
            eyebrow="The sound of your celebration"
            title="Featured Music"
            description="Find the perfect melody for every emotion, every ceremony and every unforgettable moment."
          />

          <div className="mb-8 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#54715C]">
              <FiMusic className="text-[#009B4D]" />
              Handpicked wedding tracks
            </div>

            <Link
              href="/songs"
              className="inline-flex items-center gap-2 text-xs font-bold text-[#009B4D] hover:underline"
            >
              View all songs <FiArrowRight />
            </Link>
          </div>

          {loadingSongs ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-72 animate-pulse rounded-3xl bg-[#E9EEE5]"
                />
              ))}
            </div>
          ) : songs.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#C8D7C9] bg-white p-12 text-center">
              <FiMusic className="mx-auto text-4xl text-[#009B4D]" />
              <h3 className="mt-4 font-serif text-2xl">
                Your music collection is waiting
              </h3>
              <p className="mt-2 text-sm text-[#718276]">
                Featured songs will appear here when they are added to your database.
              </p>
              <Link
                href="/songs"
                className="mt-5 inline-flex rounded-full bg-[#009B4D] px-6 py-3 text-sm font-semibold text-white"
              >
                Explore Songs
              </Link>
            </div>
          ) : (
            <motion.div
              variants={stagger}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.1 }}
              className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
            >
              {songs.slice(0, 8).map((song, index) => {
                const id = getSongId(song);
                const premium = isPremiumSong(song);
                const isCurrent = getSongId(currentSong) === id;

                return (
                  <motion.article
                    key={id || index}
                    variants={reveal}
                    className="group overflow-hidden rounded-3xl border border-[#E8E9DE] bg-white shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl"
                  >
                    <div className="relative aspect-square overflow-hidden bg-[#E6EDE4]">

                      {getSongCover(song) ? (
                        <div
                          className="absolute inset-0 bg-cover bg-center transition duration-700 group-hover:scale-110"
                          style={{
                            backgroundImage: `url("${getSongCover(song)}")`,
                          }}
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#DCEBDD] to-[#AFCBB5]">
                          <FiMusic className="text-6xl text-[#009B4D]/60" />
                        </div>
                      )}

                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/10" />

                      <span
                        className={`absolute left-4 top-4 rounded-full px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider ${premium
                            ? "bg-[#DCC397] text-[#46351E]"
                            : "bg-[#009B4D] text-white"
                          }`}
                      >
                        {premium ? "Premium" : "Free"}
                      </span>
                      
                      <button
                        type="button"
                        onClick={() => handleFavorite(song)}
                        disabled={favoriteLoading === String(id)}
                        aria-label={
                          favorites.includes(String(id))
                            ? "Remove from favourites"
                            : "Add to favourites"
                        }
                        title={
                          favorites.includes(String(id))
                            ? "Remove from favourites"
                            : "Add to favourites"
                        }
                        className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-[#174B30] backdrop-blur transition hover:scale-110 hover:text-red-500 disabled:opacity-50"
                      >
                        <FiHeart
                          className={
                            favorites.includes(String(id))
                              ? "fill-red-500 text-red-500"
                              : ""
                          }
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (isCurrent) {
                            togglePlayback();
                          } else {
                            handlePlay(song);
                          }
                        }}
                        className="absolute bottom-4 right-4 grid h-12 w-12 place-items-center rounded-full bg-white text-[#009B4D] shadow-lg transition hover:scale-110"
                        aria-label="Play song"
                      >
                        {isCurrent && isPlaying ? (
                          <FiPause size={20} />
                        ) : (
                          <FiPlay size={20} className="ml-1" />
                        )}
                      </button>
                    </div>

                    <div className="p-5">
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#009B4D]">
                        {song?.category?.name ||
                          song?.category ||
                          "Wedding Music"}
                      </p>

                      <h3 className="mt-2 truncate font-serif text-xl font-semibold text-[#174B30]">
                        {getSongTitle(song)}
                      </h3>

                      <p className="mt-1 truncate text-xs text-[#718276]">
                        {getSongArtist(song)}
                      </p>
                    </div>
                  </motion.article>
                );
              })}
            </motion.div>
          )}
        </div>
      </section>

      {/* =================================================
          PREMIUM PROMOTION
      ================================================= */}

      <section className="relative overflow-hidden bg-[#174B30] px-5 py-24 sm:px-8 lg:px-12">
        <div className="absolute -left-40 top-0 h-96 w-96 rounded-full bg-[#009B4D]/20 blur-[100px]" />
        <div className="absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-[#DCC397]/10 blur-[100px]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">

          <motion.div
            variants={reveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#DCC397]">
              The premium experience
            </p>

            <h2 className="mt-5 font-serif text-4xl font-semibold leading-tight text-white sm:text-6xl">
              Make Every
              <br />
              Moment Sound
              <br />
              <span className="italic text-[#DCC397]">Extraordinary.</span>
            </h2>

            <p className="mt-6 max-w-lg text-sm leading-8 text-white/70">
              Unlock a more beautiful music experience with exclusive
              wedding tracks and premium access for your celebrations.
            </p>

            <div className="mt-8 space-y-4">
              {[
                "Access to premium music",
                "Exclusive wedding collections",
                "A richer celebration experience",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-3 text-sm text-white/90"
                >
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-[#009B4D] text-white">
                    <FiCheck size={13} />
                  </span>
                  {item}
                </div>
              ))}
            </div>

            <Link
              href="/premium"
              className="mt-10 inline-flex items-center gap-3 rounded-full bg-[#DCC397] px-8 py-4 text-sm font-bold text-[#174B30] transition hover:-translate-y-1 hover:bg-white"
            >
              Explore Premium Plans
              <FiArrowRight />
            </Link>

            <p className="mt-5 text-xs text-white/50">
              Monthly and yearly membership options available.
            </p>
          </motion.div>

          <motion.div
            variants={reveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="relative"
          >
            <div
              className="aspect-[4/5] overflow-hidden rounded-[2rem] border border-white/20 bg-cover bg-center shadow-2xl"
              style={{
                backgroundImage:
                  "url('https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1100&q=90')",
              }}
            />

            <div className="absolute -bottom-7 -left-4 rounded-2xl border border-[#E7D5B7] bg-[#FAF5E9] p-6 shadow-xl sm:-left-8">
              <div className="flex items-center gap-3">
                <div className="grid h-12 w-12 place-items-center rounded-full bg-[#174B30] text-[#DCC397]">
                  <FiHeadphones size={23} />
                </div>

                <div>
                  <p className="font-serif text-xl font-semibold text-[#174B30]">
                    Premium
                  </p>
                  <p className="text-xs text-[#718276]">
                    Celebrate without limits
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* =================================================
          PHOTOGRAPHY SHOWCASE
      ================================================= */}

      <section className="px-5 py-24 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl">

          <SectionHeading
            eyebrow="Captured with love"
            title="Frames That Last Forever"
            description="Every smile, every ritual and every little detail deserves to be remembered."
          />

          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:grid-rows-2">

            <motion.div
              whileHover={{ scale: 1.02 }}
              className="relative col-span-2 row-span-2 min-h-[350px] overflow-hidden rounded-3xl bg-cover bg-center md:min-h-[550px]"
              style={{
                backgroundImage:
                  "url('https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=1200')",
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-7 left-7 text-white">
                <p className="text-[10px] uppercase tracking-[0.3em]">
                  The big day
                </p>
                <h3 className="mt-2 font-serif text-3xl sm:text-4xl">
                  Forever Begins
                </h3>
              </div>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.02 }}
              className="relative min-h-[170px] overflow-hidden rounded-3xl bg-cover bg-center md:min-h-0"
              style={{
                backgroundImage:
                  "url('https://images.unsplash.com/photo-1519741497674-611481863552?w=800')",
              }}
            />

            <motion.div
              whileHover={{ scale: 1.02 }}
              className="relative min-h-[170px] overflow-hidden rounded-3xl bg-cover bg-center md:min-h-0"
              style={{
                backgroundImage:
                  "url('https://images.unsplash.com/photo-1507504031003-b417219a0fde?w=800')",
              }}
            />

            <motion.div
              whileHover={{ scale: 1.02 }}
              className="relative col-span-2 min-h-[180px] overflow-hidden rounded-3xl bg-cover bg-center"
              style={{
                backgroundImage:
                  "url('https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=1000')",
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-black/50 to-transparent" />
              <div className="absolute bottom-5 left-6 text-white">
                <p className="text-[10px] uppercase tracking-[0.3em]">
                  Little details
                </p>
                <h3 className="mt-1 font-serif text-2xl">
                  Beautifully Remembered
                </h3>
              </div>
            </motion.div>
          </div>

          <div className="mt-10 text-center">
            <Link
              href="/gallery"
              className="inline-flex items-center gap-3 rounded-full border border-[#174B30] px-7 py-3.5 text-sm font-bold transition hover:bg-[#174B30] hover:text-white"
            >
              Explore Gallery
              <FiCamera />
            </Link>
          </div>
        </div>
      </section>

      {/* =================================================
          CATEGORIES
      ================================================= */}

      <section className="bg-[#F0F3E9] px-5 py-24 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl">

          <SectionHeading
            eyebrow="Every ceremony has a story"
            title="Explore Wedding Categories"
            description="From the first celebration to the final farewell, discover inspiration for every wedding ritual."
          />

          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {categories.map((category, index) => (
              <motion.div
                key={category._id || category.id || category.slug || index}
                variants={reveal}
                whileHover={{ y: -7 }}
              >
                <Link
                  href={`/categories/${category.slug || category._id}`}
                  className="group relative block h-[310px] overflow-hidden rounded-3xl bg-[#DDE8DC]"
                >
                  <div
                    className="absolute inset-0 bg-cover bg-center transition duration-700 group-hover:scale-110"
                    style={{
                      backgroundImage: `url("${category.image ||
                        category.coverImage ||
                        fallbackCategories[index % fallbackCategories.length].image
                        }")`,
                    }}
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />

                  <div className="absolute bottom-0 left-0 right-0 p-7 text-white">
                    <div className="flex items-end justify-between">
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.25em] text-white/70">
                          Wedding Collection
                        </p>

                        <h3 className="mt-2 font-serif text-3xl font-semibold">
                          {category.name || category.title}
                        </h3>

                        <p className="mt-2 max-w-[240px] text-xs text-white/75">
                          {category.description ||
                            "Discover beautiful wedding inspiration"}
                        </p>
                      </div>

                      <span className="grid h-11 w-11 place-items-center rounded-full border border-white/60 transition group-hover:bg-white group-hover:text-[#174B30]">
                        <FiArrowUpRight size={20} />
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* =================================================
          TESTIMONIALS
      ================================================= */}

      <section className="px-5 py-24 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl">

          <SectionHeading
            eyebrow="Words from our community"
            title="Stories Filled With Love"
            description="A little love from the people who made their celebrations memorable with us."
          />

          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((review, index) => (
              <motion.div
                key={review.name}
                variants={reveal}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="rounded-3xl border border-[#E7E9DF] bg-white p-8 shadow-sm transition hover:-translate-y-2 hover:shadow-lg"
              >
                <div className="flex gap-1 text-[#C39D58]">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <FiStar key={star} className="fill-current" />
                  ))}
                </div>

                <p className="mt-7 font-serif text-xl leading-8 text-[#315B3D]">
                  “{review.quote}”
                </p>

                <div className="mt-8 flex items-center gap-4 border-t border-[#E9EDE5] pt-6">
                  <div className="grid h-12 w-12 place-items-center rounded-full bg-[#E4EEE2] font-serif text-sm font-bold text-[#174B30]">
                    {review.initials}
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-[#174B30]">
                      {review.name}
                    </h4>
                    <p className="mt-1 text-xs text-[#718276]">
                      {review.role}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================
          FAQ
      ================================================= */}

      <section className="bg-[#F0F3E9] px-5 py-24 sm:px-8 lg:px-12">
        <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-[0.8fr_1.2fr]">

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#009B4D]">
              Need a little help?
            </p>

            <h2 className="mt-5 font-serif text-4xl font-semibold leading-tight text-[#174B30] sm:text-6xl">
              Frequently
              <br />
              Asked
              <br />
              Questions.
            </h2>

            <p className="mt-6 max-w-sm text-sm leading-8 text-[#718276]">
              Everything you need to know about exploring music,
              discovering wedding inspiration and enjoying Rhythm & Frames.
            </p>

            <Link
              href="/contact"
              className="mt-8 inline-flex items-center gap-3 text-sm font-bold text-[#009B4D] hover:underline"
            >
              Still have questions? Contact us
              <FiArrowRight />
            </Link>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, index) => {
              const isOpen = openFaq === index;

              return (
                <div
                  key={faq.question}
                  className="overflow-hidden rounded-2xl border border-[#E0E8DC] bg-white"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setOpenFaq(isOpen ? -1 : index)
                    }
                    className="flex w-full items-center justify-between gap-5 px-6 py-5 text-left"
                    aria-expanded={isOpen}
                  >
                    <span className="text-sm font-bold text-[#174B30] sm:text-base">
                      {faq.question}
                    </span>

                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#EAF2E8] text-[#009B4D]">
                      {isOpen ? <FiChevronUp /> : <FiChevronDown />}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                      >
                        <p className="px-6 pb-6 text-sm leading-7 text-[#718276]">
                          {faq.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =================================================
          FOOTER
      ================================================= */}

     <Footer/>

      {/* =================================================
          PREMIUM MESSAGE
      ================================================= */}

      <AnimatePresence>
        {premiumMessage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-5 backdrop-blur-sm"
            onClick={() => setPremiumMessage("")}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              onClick={(event) => event.stopPropagation()}
              className="relative w-full max-w-md rounded-3xl bg-[#FAF8F1] p-8 text-center shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setPremiumMessage("")}
                aria-label="Close"
                className="absolute right-5 top-5 text-[#718276]"
              >
                <FiX size={20} />
              </button>

              <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#E6EEDF] text-3xl text-[#009B4D]">
                <FiHeadphones />
              </div>

              <h3 className="mt-6 font-serif text-3xl font-semibold text-[#174B30]">
                Premium Access
              </h3>

              <p className="mt-3 text-sm leading-7 text-[#718276]">
                {premiumMessage}
              </p>

              <Link
                href="/premium"
                className="mt-7 inline-flex items-center gap-3 rounded-full bg-[#009B4D] px-7 py-3.5 text-sm font-bold text-white hover:bg-[#007C3D]"
              >
                View Subscription Plans
                <FiArrowRight />
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </main>
  );
}
