
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  FiArrowRight,
  FiMusic,
  FiLoader,
  FiRefreshCw,
  FiImage,
} from "react-icons/fi";

import categoryApi from "@/services/categoryApi";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

const getSlug = (category) =>
  category.slug ||
  category.urlSlug ||
  category.name
    ?.toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") ||
  category._id;

const getImage = (category) => {
  if (!category.imageFileId) return null;

  return `${API_BASE}/api/media/${category.imageFileId}`;
};

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCategories = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await categoryApi.getAll();

      setCategories(
        Array.isArray(data)
          ? data
          : Array.isArray(data?.categories)
            ? data.categories
            : []
      );
    } catch (err) {
      console.error(
        "Unable to load categories:",
        err.response?.data || err.message
      );

      setError("We couldn't load categories right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  return (
    <main className="min-h-screen bg-[#FAF7EF]">
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-[#123D2A] px-5 py-20 text-white sm:py-28">
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#102F22] via-[#123D2A]/90 to-[#123D2A]/55" />

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="mx-auto max-w-7xl"
        >
          <p className="mb-4 text-xs font-bold uppercase tracking-[4px] text-[#C9DDBE]">
            Find the perfect soundtrack
          </p>

          <h1 className="max-w-3xl text-4xl font-extrabold leading-tight sm:text-6xl">
            Every wedding moment
            <span className="block text-[#D6B66C]">
              has its own rhythm.
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-7 text-white/75 sm:text-lg">
            Explore music collections for every ceremony, celebration, and
            unforgettable memory.
          </p>

          <a
            href="#all-categories"
            className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#D6B66C] px-7 py-3.5 text-sm font-bold text-[#173B29] transition hover:-translate-y-1 hover:bg-[#E8CC8D]"
          >
            Explore categories <FiArrowRight />
          </a>
        </motion.div>
      </section>

      {/* Dynamic category listing */}
      <section
        id="all-categories"
        className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20"
      >
        <div className="mb-9">
          <p className="mb-2 text-xs font-bold uppercase tracking-[3px] text-[#A17A35]">
            Made for your moments
          </p>

          <h2 className="text-3xl font-extrabold text-[#174B30] sm:text-4xl">
            Explore wedding categories
          </h2>

          <p className="mt-3 max-w-xl text-sm leading-6 text-[#718073]">
            From the first celebration to the final dance, find music that
            makes every occasion special.
          </p>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center gap-3 text-[#55735D]">
            <FiLoader className="animate-spin" size={22} />
            <span className="text-sm font-medium">
              Loading categories...
            </span>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-100 bg-white p-8 text-center">
            <p className="text-sm text-red-600">{error}</p>

            <button
              onClick={loadCategories}
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#174B30] px-5 py-2.5 text-sm font-semibold text-white"
            >
              <FiRefreshCw /> Try again
            </button>
          </div>
        ) : categories.length === 0 ? (
          <div className="rounded-2xl border border-[#E5E3D8] bg-white px-6 py-16 text-center">
            <FiMusic className="mx-auto mb-3 text-[#A17A35]" size={30} />

            <h3 className="font-bold text-[#174B30]">
              No categories available
            </h3>

            <p className="mt-2 text-sm text-[#829084]">
              Published categories added through the admin dashboard will
              appear here.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category, index) => {
              const slug = getSlug(category);
              const imageUrl = getImage(category);

              return (
                <motion.div
                  key={category._id || slug || index}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.45,
                    delay: (index % 3) * 0.07,
                  }}
                >
                  <Link
                    href={`/categories/${slug}`}
                    className="group relative block h-[340px] overflow-hidden rounded-[26px] bg-[#DDE5D9] shadow-[0_12px_35px_rgba(23,75,48,0.08)]"
                  >
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={`${category.name} wedding celebration`}
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#174B30] to-[#789080]">
                        <FiImage
                          size={55}
                          className="text-white/50"
                        />
                      </div>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-[#10291D]/95 via-[#10291D]/20 to-transparent" />

                    <div className="absolute inset-x-0 bottom-0 p-6">
                      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-white/15 text-white backdrop-blur-md">
                        <FiMusic size={18} />
                      </div>

                      <h3 className="text-2xl font-extrabold text-white">
                        {category.name}
                      </h3>

                      <p className="mt-2 line-clamp-2 max-w-sm text-sm leading-6 text-white/75">
                        {category.description ||
                          "Discover music curated for this special wedding moment."}
                      </p>

                      <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#E8CC8D]">
                        Explore collection
                        <FiArrowRight className="transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}
      </section>

      {/* Closing banner */}
      <section className="px-5 pb-16">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-[28px] bg-[#E9EBDD] px-6 py-12 text-center sm:px-12">
          <p className="text-xs font-bold uppercase tracking-[3px] text-[#A17A35]">
            Your story, your soundtrack
          </p>

          <h2 className="mx-auto mt-3 max-w-2xl text-2xl font-extrabold text-[#174B30] sm:text-3xl">
            Make every wedding moment sound unforgettable.
          </h2>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-[#718073]">
            Explore the collections and find the music that feels like you.
          </p>
        </div>
      </section>
    </main>
  );
}
