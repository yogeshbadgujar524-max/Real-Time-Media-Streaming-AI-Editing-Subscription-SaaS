"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { FiX, FiLock, FiArrowRight } from "react-icons/fi";

import { useAuth } from "@/context/AuthContext";

const INTERVAL = 15000;

export default function LoginReminderPopup() {
  const { user, loading } = useAuth();
  const pathname = usePathname();

  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Don't display the popup while authentication is loading.
    if (loading) return;

    // Don't display it to authenticated users.
    if (user) {
      setIsOpen(false);
      return;
    }

    // Don't interrupt visitors who are already on authentication pages.
    const isAuthPage =
      pathname === "/login" ||
      pathname === "/register" ||
      pathname.startsWith("/forgot-password") ||
      pathname.startsWith("/reset-password");

    if (isAuthPage) {
      setIsOpen(false);
      return;
    }

    // Show the popup every 15 seconds.
    const intervalId = setInterval(() => {
      setIsOpen(true);
    }, INTERVAL);

    return () => clearInterval(intervalId);
  }, [user, loading, pathname]);

  if (loading || user || !isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 px-4 py-6 backdrop-blur-sm"
      role="presentation"
      onClick={() => setIsOpen(false)}
    >
      <motion.div
        initial={{ opacity: 0, y: 35, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20 }}
        transition={{ duration: 0.3 }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="login-popup-title"
        onClick={(event) => event.stopPropagation()}
        className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-[#E8DFC8] bg-[#FAF7EF] shadow-2xl"
      >
        {/* Close button */}
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          aria-label="Close login popup"
          className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#174B30] shadow-sm transition hover:bg-[#E9EBDD]"
        >
          <FiX size={19} />
        </button>

        {/* Brand header */}
        <div className="bg-[#103C29] px-6 pb-8 pt-9 text-center text-white sm:px-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFCC00] text-[#103C29]">
            <FiLock size={25} />
          </div>

          <p className="mt-5 text-xs font-bold uppercase tracking-[3px] text-[#E8CC8D]">
            Welcome to Rhythm & Frames
          </p>

          <h2
            id="login-popup-title"
            className="mt-3 text-2xl font-extrabold sm:text-3xl"
          >
            Your celebration starts here.
          </h2>

          <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-white/70">
            Login to enjoy wedding music, curated collections and your
            personalized favourites.
          </p>
        </div>

        {/* Moving marquee */}
        <div className="overflow-hidden border-y border-[#E8DFC8] bg-[#FFCC00] py-3">
          <motion.div
            className="flex w-max items-center whitespace-nowrap"
            animate={{ x: ["0%", "-50%"] }}
            transition={{
              duration: 16,
              ease: "linear",
              repeat: Infinity,
            }}
          >
            {[0, 1, 2, 3].map((item) => (
              <span
                key={item}
                className="px-5 text-xs font-extrabold uppercase tracking-[2px] text-[#103C29]"
              >
                Login now • Discover beautiful wedding music • Create
                unforgettable moments •
              </span>
            ))}
          </motion.div>
        </div>

        {/* Actions */}
        <div className="px-6 py-7 sm:px-10">
          <Link
            href={`/login?next=${encodeURIComponent(pathname || "/")}`}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#087C43] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#066638]"
          >
            Login to your account
            <FiArrowRight size={17} />
          </Link>

          <p className="mt-4 text-center text-sm text-[#819084]">
            Don't have an account?{" "}
            <Link
              href="/register"
              className="font-bold text-[#087C43] hover:underline"
            >
              Create account
            </Link>
          </p>

          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="mt-4 w-full text-center text-xs font-semibold text-[#819084] transition hover:text-[#174B30]"
          >
            Maybe later
          </button>
        </div>
      </motion.div>
    </div>
  );
}