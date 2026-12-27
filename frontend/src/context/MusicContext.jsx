
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import Image from "next/image";
import Link from "next/link";

import {
  FiPause,
  FiPlay,
  FiX,
  FiVolume2,
  FiLock,
} from "react-icons/fi";

import api from "@/lib/axios";

const MusicContext = createContext(null);

const API_ORIGIN = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

const mediaUrl = (id) => `${API_ORIGIN}/api/media/${id}`;

const formatTime = (value = 0) => {
  if (!Number.isFinite(value)) return "0:00";

  const minutes = Math.floor(value / 60);
  const seconds = Math.floor(value % 60);

  return `${minutes}:${String(seconds).padStart(2, "0")}`;
};

export function MusicProvider({ children }) {
  const audioRef = useRef(null);
  const playRequestRef = useRef(0);

  const [currentSong, setCurrentSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [playbackError, setPlaybackError] = useState(false);

  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [checkingAccess, setCheckingAccess] = useState(false);

  // Check access with the backend before selecting a song.
  const playSong = useCallback(async (song) => {
    if (!song?.audioFileId) return false;

    const requestId = ++playRequestRef.current;

    setCheckingAccess(true);
    setPlaybackError(false);
    setShowPremiumModal(false);

    try {
      await api.get(`/media/${song.audioFileId}/access`);

      // Ignore an older request if another song was selected.
      if (requestId !== playRequestRef.current) {
        return false;
      }

      setCurrentTime(0);
      setDuration(0);
      setCurrentSong(song);
      setIsPlaying(true);

      return true;
    } catch (error) {
      if (requestId !== playRequestRef.current) {
        return false;
      }

      const status = error?.response?.status;

      if (status === 401 || status === 403) {
        audioRef.current?.pause();

        setCurrentSong(null);
        setIsPlaying(false);
        setCurrentTime(0);
        setDuration(0);
        setShowPremiumModal(true);

        return false;
      }

      setPlaybackError(true);
      setIsPlaying(false);

      return false;
    } finally {
      if (requestId === playRequestRef.current) {
        setCheckingAccess(false);
      }
    }
  }, []);

  const closePremiumModal = useCallback(() => {
    setShowPremiumModal(false);
  }, []);

  const togglePlayback = useCallback(async () => {
    const audio = audioRef.current;

    if (!audio || !currentSong) return;

    if (audio.paused) {
      try {
        await audio.play();
        setIsPlaying(true);
        setPlaybackError(false);
      } catch {
        setIsPlaying(false);
        setPlaybackError(true);
      }
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }, [currentSong]);

  const closePlayer = useCallback(() => {
    playRequestRef.current += 1;

    audioRef.current?.pause();

    setCurrentSong(null);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setPlaybackError(false);
    setCheckingAccess(false);
  }, []);

  // Load and play the selected song.
  useEffect(() => {
    const audio = audioRef.current;

    if (!audio || !currentSong) return;

    let cancelled = false;

    audio.src = mediaUrl(currentSong.audioFileId);
    audio.volume = volume;
    audio.load();

    const startPlayback = async () => {
      try {
        await audio.play();

        if (!cancelled) {
          setIsPlaying(true);
          setPlaybackError(false);
        }
      } catch {
        if (!cancelled) {
          setIsPlaying(false);
          setPlaybackError(true);
        }
      }
    };

    startPlayback();

    return () => {
      cancelled = true;
    };
  }, [currentSong]);

  // Update volume without restarting the song.
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const value = useMemo(
    () => ({
      currentSong,
      isPlaying,
      currentTime,
      duration,
      volume,
      playbackError,
      checkingAccess,
      showPremiumModal,
      playSong,
      togglePlayback,
      closePlayer,
      closePremiumModal,
      setVolume,
      setPlaybackError,
    }),
    [
      currentSong,
      isPlaying,
      currentTime,
      duration,
      volume,
      playbackError,
      checkingAccess,
      showPremiumModal,
      playSong,
      togglePlayback,
      closePlayer,
      closePremiumModal,
    ]
  );

  return (
    <MusicContext.Provider value={value}>
      {children}

      <audio
        ref={audioRef}
        preload="none"
        onTimeUpdate={(event) =>
          setCurrentTime(event.currentTarget.currentTime)
        }
        onLoadedMetadata={(event) =>
          setDuration(event.currentTarget.duration || 0)
        }
        onEnded={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onError={() => {
          if (currentSong) {
            setIsPlaying(false);
            setPlaybackError(true);
          }
        }}
      />

      {/* Music Player */}
      {currentSong && (
        <div className="fixed inset-x-0 bottom-0 z-[70] border-t border-[#D9E4D9] bg-[#FAF5E9]/95 px-3 py-3 shadow-[0_-12px_40px_rgba(23,75,48,0.12)] backdrop-blur-xl sm:px-6">
          <div className="mx-auto flex max-w-7xl items-center gap-3">

            {/* Cover */}
            <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-[#DDE8DC]">
              {currentSong.coverFileId ? (
                <Image
                  src={mediaUrl(currentSong.coverFileId)}
                  alt={currentSong.title}
                  fill
                  unoptimized
                  sizes="44px"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-[#009B4D]">
                  ♫
                </div>
              )}
            </div>

            {/* Song details */}
            <div className="min-w-0 w-32 sm:w-48">
              <p className="truncate text-sm font-bold text-[#174B30]">
                {currentSong.title}
              </p>

              <p className="truncate text-xs text-[#718276]">
                {currentSong.artist}
              </p>

              {playbackError && (
                <p className="truncate text-[10px] text-red-600">
                  Unable to play this song
                </p>
              )}
            </div>

            {/* Play / pause */}
            <button
              type="button"
              onClick={togglePlayback}
              aria-label={isPlaying ? "Pause song" : "Play song"}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#009B4D] text-white hover:bg-[#007C3D]"
            >
              {isPlaying ? <FiPause /> : <FiPlay />}
            </button>

            {/* Progress */}
            <div className="hidden min-w-0 flex-1 items-center gap-3 sm:flex">
              <span className="w-10 text-right text-[11px] tabular-nums text-[#718276]">
                {formatTime(currentTime)}
              </span>

              <input
                aria-label="Song progress"
                type="range"
                min="0"
                max={duration || 0}
                value={Math.min(currentTime, duration || 0)}
                onChange={(event) => {
                  const next = Number(event.target.value);

                  if (audioRef.current) {
                    audioRef.current.currentTime = next;
                  }

                  setCurrentTime(next);
                }}
                className="h-1.5 flex-1 cursor-pointer accent-[#009B4D]"
              />

              <span className="w-10 text-[11px] tabular-nums text-[#718276]">
                {formatTime(duration)}
              </span>
            </div>

            {/* Volume */}
            <label className="hidden items-center gap-2 text-[#54715C] md:flex">
              <FiVolume2 />

              <input
                aria-label="Volume"
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={volume}
                onChange={(event) =>
                  setVolume(Number(event.target.value))
                }
                className="w-20 accent-[#009B4D]"
              />
            </label>

            {/* Close */}
            <button
              type="button"
              onClick={closePlayer}
              aria-label="Close music player"
              className="ml-auto grid h-9 w-9 shrink-0 place-items-center rounded-full text-[#54715C] hover:bg-[#E8F1E8]"
            >
              <FiX />
            </button>
          </div>
        </div>
      )}

      {/* Premium Access Modal */}
      {showPremiumModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 px-4 py-6 backdrop-blur-sm"
          onClick={closePremiumModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="premium-modal-title"
            className="relative w-full max-w-md overflow-hidden rounded-3xl border border-[#E3EBDD] bg-[#FAF5E9] p-7 text-center shadow-2xl sm:p-9"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={closePremiumModal}
              aria-label="Close premium popup"
              className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full text-[#54715C] transition hover:bg-[#E8F1E8]"
            >
              <FiX size={20} />
            </button>

            <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-2xl bg-[#E3EBDD] text-[#009B4D]">
              <FiLock size={28} />
            </div>

            <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-[#009B4D]">
              Premium Collection
            </p>

            <h2
              id="premium-modal-title"
              className="mb-3 text-2xl font-bold text-[#174B30] sm:text-3xl"
            >
              Unlock Premium Music
            </h2>

            <p className="mb-7 text-sm leading-7 text-[#718276]">
              This song is available to premium members only.
              Subscribe to enjoy our exclusive wedding music collection.
            </p>

            <Link
              href="/premium"
              onClick={closePremiumModal}
              className="flex w-full items-center justify-center rounded-full bg-[#009B4D] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#009B4D]/20 transition hover:bg-[#007C3D]"
            >
              Subscribe Now
            </Link>

            <button
              type="button"
              onClick={closePremiumModal}
              className="mt-4 text-sm font-medium text-[#718276] transition hover:text-[#174B30]"
            >
              Maybe later
            </button>
          </div>
        </div>
      )}
    </MusicContext.Provider>
  );
}

export function useMusic() {
  const context = useContext(MusicContext);

  if (!context) {
    throw new Error("useMusic must be used inside MusicProvider");
  }

  return context;
}
