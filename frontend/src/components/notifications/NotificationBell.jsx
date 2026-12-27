
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  FiBell,
  FiCheck,
  FiCheckCircle,
  FiMusic,
  FiCreditCard,
  FiInfo,
  FiArrowRight,
} from "react-icons/fi";

import { useNotifications } from "@/context/NotificationContext";

function getNotificationIcon(type = "") {
  const value = type.toLowerCase();

  if (value.includes("song") || value.includes("music")) {
    return FiMusic;
  }

  if (value.includes("payment") || value.includes("subscription")) {
    return FiCreditCard;
  }

  return FiInfo;
}

function formatTime(date) {
  if (!date) return "";

  const value = new Date(date);

  if (Number.isNaN(value.getTime())) return "";

  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value);
}

export default function NotificationBell() {
  const {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    markAllAsRead,
  } = useNotifications();

  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const recentNotifications = notifications.slice(0, 5);

  return (
    <div className="relative" ref={wrapperRef}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={`Notifications, ${unreadCount} unread`}
        aria-expanded={open}
        className="relative grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/5 text-gray-600 transition hover:bg-white/10"
      >
        <FiBell size={19} />

        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-amber-400 px-1 text-[10px] font-bold text-black">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.18 }}
            className="absolute right-0 top-14 z-[100] w-[min(360px,calc(100vw-24px))] overflow-hidden rounded-2xl border border-white/10 bg-[#101b16] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
              <div>
                <h3 className="font-semibold text-white">
                  Notifications
                </h3>
                <p className="mt-1 text-xs text-gray-400">
                  {unreadCount} unread messages
                </p>
              </div>

              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllAsRead}
                  className="text-xs font-medium text-amber-400 hover:text-amber-300"
                >
                  Mark all read
                </button>
              )}
            </div>

            <div className="max-h-[380px] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
              {loading ? (
                <div className="p-8 text-center text-sm text-gray-400">
                  Loading notifications...
                </div>
              ) : recentNotifications.length === 0 ? (
                <div className="p-8 text-center">
                  <FiBell className="mx-auto mb-3 text-3xl text-gray-500" />
                  <p className="text-sm text-white">
                    You're all caught up!
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    New updates will appear here.
                  </p>
                </div>
              ) : (
                recentNotifications.map((notification) => {
                  const Icon = getNotificationIcon(notification.type);

                  return (
                    <button
                      key={notification._id}
                      type="button"
                      onClick={() => {
                        if (!notification.isRead) {
                          markAsRead(notification._id);
                        }
                      }}
                      className={`flex w-full gap-3 border-b border-white/5 px-4 py-4 text-left transition hover:bg-white/5 ${
                        !notification.isRead ? "bg-white/[0.04]" : ""
                      }`}
                    >
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-amber-400/10 text-amber-400">
                        <Icon size={18} />
                      </span>

                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium text-white">
                          {notification.title || "Notification"}
                        </span>

                        <span className="mt-1 block text-xs leading-5 text-gray-400">
                          {notification.message || notification.body || ""}
                        </span>

                        <span className="mt-2 block text-[10px] text-gray-500">
                          {formatTime(notification.createdAt)}
                        </span>
                      </span>

                      {!notification.isRead && (
                        <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-amber-400" />
                      )}
                    </button>
                  );
                })
              )}
            </div>

            <Link
              href="/notifications"
              onClick={() => setOpen(false)}
              className="flex items-center justify-center gap-2 px-4 py-4 text-sm font-semibold text-amber-400 transition hover:bg-white/5"
            >
              View all notifications
              <FiArrowRight />
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
