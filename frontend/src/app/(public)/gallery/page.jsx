
"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  FiImage,
  FiLoader,
  FiRefreshCw,
  FiX,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";

import galleryApi, {
  getGalleryImageUrl,
} from "@/services/galleryApi";

export default function PublicGalleryPage() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(null);

  useEffect(() => {
    let mounted = true;

    const loadGallery = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await galleryApi.getPublicImages();

        if (mounted) {
          setImages(result.filter((image) => image.isPublished));
        }
      } catch (err) {
        if (mounted) {
          setError(
            err.response?.data?.message ||
              "Unable to load gallery images."
          );
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadGallery();

    return () => {
      mounted = false;
    };
  }, []);

  const closeViewer = () => setSelectedIndex(null);

  const showPrevious = () => {
    setSelectedIndex((current) =>
      current === 0 ? images.length - 1 : current - 1
    );
  };

  const showNext = () => {
    setSelectedIndex((current) =>
      current === images.length - 1 ? 0 : current + 1
    );
  };

  useEffect(() => {
    if (selectedIndex === null) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") closeViewer();
      if (event.key === "ArrowLeft") showPrevious();
      if (event.key === "ArrowRight") showNext();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedIndex, images.length]);

  return (
    <main className="min-h-screen overflow-hidden bg-[#fafaf8]">

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#102b22] px-5 py-24 text-center sm:py-32">
        <div className="absolute -left-32 -top-32 h-80 w-80 rounded-full bg-emerald-700/20 blur-3xl" />
        <div className="absolute -bottom-40 -right-20 h-96 w-96 rounded-full bg-amber-500/10 blur-3xl" />

        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="relative mx-auto max-w-3xl"
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm text-amber-200">
            <FiImage />
            Our Memories
          </div>

          <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-6xl">
            Moments Worth
            <span className="block font-serif italic text-amber-300">
              Remembering
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-white/65 sm:text-base">
            A collection of beautiful moments, timeless celebrations,
            and memories captured through our lens.
          </p>

          <div className="mx-auto mt-8 h-px w-24 bg-amber-400/70" />
        </motion.div>
      </section>

      {/* Gallery */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-emerald-800">
              The Collection
            </p>

            <h2 className="font-serif text-3xl text-gray-900 sm:text-4xl">
              Our Gallery
            </h2>

            <p className="mt-3 text-sm text-gray-500">
              Explore the moments that make every celebration special.
            </p>
          </div>

          {!loading && !error && images.length > 0 && (
            <p className="text-sm font-medium text-gray-500">
              {images.length} {images.length === 1 ? "Image" : "Images"}
            </p>
          )}
        </div>

        {loading ? (
          <div className="flex min-h-72 items-center justify-center">
            <FiLoader className="animate-spin text-3xl text-emerald-800" />
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-100 bg-white px-5 py-16 text-center">
            <p className="text-sm text-red-600">{error}</p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-900"
            >
              <FiRefreshCw />
              Try Again
            </button>
          </div>
        ) : images.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-20 text-center">
            <FiImage className="mx-auto text-4xl text-gray-300" />

            <h3 className="mt-4 font-serif text-2xl text-gray-800">
              Beautiful moments are coming soon
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Our gallery is being prepared. Please visit again soon.
            </p>
          </div>
        ) : (
          <div className="columns-1 gap-5 sm:columns-2 lg:columns-3">
            {images.map((image, index) => (
              <motion.button
                key={image._id}
                type="button"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{
                  duration: 0.5,
                  delay: Math.min((index % 4) * 0.08, 0.24),
                }}
                onClick={() => setSelectedIndex(index)}
                className="group mb-5 block w-full break-inside-avoid overflow-hidden rounded-2xl bg-gray-100 text-left shadow-sm"
                aria-label={`View gallery image ${index + 1}`}
              >
                <img
                  src={getGalleryImageUrl(image.imageFileId)}
                  alt={`Wedding gallery image ${index + 1}`}
                  loading="lazy"
                  className="h-auto max-h-[650px] w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                />
              </motion.button>
            ))}
          </div>
        )}
      </section>

      {/* Lightbox */}
      {selectedIndex !== null && images[selectedIndex] && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4"
          onClick={closeViewer}
        >
          <button
            type="button"
            onClick={closeViewer}
            aria-label="Close image viewer"
            className="absolute right-5 top-5 z-10 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/20"
          >
            <FiX className="text-2xl" />
          </button>

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  showPrevious();
                }}
                aria-label="Previous image"
                className="absolute left-3 z-10 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/20 sm:left-6"
              >
                <FiChevronLeft className="text-2xl" />
              </button>

              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  showNext();
                }}
                aria-label="Next image"
                className="absolute right-3 z-10 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/20 sm:right-6"
              >
                <FiChevronRight className="text-2xl" />
              </button>
            </>
          )}

          <motion.img
            key={images[selectedIndex]._id}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={(event) => event.stopPropagation()}
            src={getGalleryImageUrl(
              images[selectedIndex].imageFileId
            )}
            alt={`Gallery image ${selectedIndex + 1}`}
            className="max-h-[85vh] max-w-[90vw] rounded-lg object-contain"
          />

          <p className="absolute bottom-5 text-sm text-white/70">
            {selectedIndex + 1} / {images.length}
          </p>
        </div>
      )}
    </main>
  );
}
