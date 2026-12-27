
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  FiBell,
  FiCheck,
  FiCheckCircle,
  FiMusic,
  FiCreditCard,
  FiInfo,
  FiLoader,
} from "react-icons/fi";

import { useAuth } from "@/context/AuthContext";
import { useNotifications } from "@/context/NotificationContext";

function getIcon(type = "") {
  const value = type.toLowerCase();

  if (value.includes("song") || value.includes("music")) {
    return FiMusic;
  }

  if (value.includes("payment") || value.includes("subscription")) {
    return FiCreditCard;
  }

  return FiInfo;
}

function formatDate(date) {
  if (!date) return "";

  const value = new Date(date);

  if (Number.isNaN(value.getTime())) return "";

  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value);
}

export default function NotificationsPage() {
  const router = useRouter();
  const { isAuthenticated, loading: authLoading } = useAuth();

  const {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    markAllAsRead,
    fetchNotifications,
  } = useNotifications();

  const [filter, setFilter] = useState("all");

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchNotifications();
    }
  }, [isAuthenticated, fetchNotifications]);

  const visibleNotifications = notifications.filter((item) => {
    if (filter === "unread") return !item.isRead;
    if (filter === "read") return item.isRead;
    return true;
  });

  if (authLoading || !isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#08120d]">
        <FiLoader className="animate-spin text-3xl text-amber-400" />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#08120d] px-4 pb-20 pt-32 text-white">
      <div className="mx-auto max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-400/10 text-amber-400">
            <FiBell size={27} />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold md:text-4xl">
                Notifications
              </h1>
              <p className="mt-2 text-sm text-gray-400">
                Stay updated with your latest activity.
              </p>
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllAsRead}
                className="flex items-center gap-2 rounded-full border border-amber-400/30 px-4 py-2 text-sm text-amber-400 transition hover:bg-amber-400/10"
              >
                <FiCheckCircle />
                Mark all as read
              </button>
            )}
          </div>
        </motion.div>

        <div className="mb-6 flex flex-wrap gap-2">
          {[
            { id: "all", label: "All" },
            { id: "unread", label: `Unread (${unreadCount})` },
            { id: "read", label: "Read" },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`rounded-full px-5 py-2 text-sm transition ${
                filter === item.id
                  ? "bg-amber-400 font-semibold text-black"
                  : "border border-white/10 bg-white/5 text-gray-300 hover:bg-white/10"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
          {loading ? (
            <div className="p-12 text-center text-gray-400">
              <FiLoader className="mx-auto mb-3 animate-spin text-2xl text-amber-400" />
              Loading notifications...
            </div>
          ) : visibleNotifications.length === 0 ? (
            <div className="p-12 text-center">
              <FiBell className="mx-auto mb-4 text-4xl text-gray-600" />
              <h2 className="text-lg font-semibold">
                No notifications found
              </h2>
              <p className="mt-2 text-sm text-gray-400">
                {filter === "unread"
                  ? "You have no unread notifications."
                  : "Your notifications will appear here."}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-white/10">
              {visibleNotifications.map((notification, index) => {
                const Icon = getIcon(notification.type);

                return (
                  <motion.div
                    key={notification._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(index * 0.04, 0.3) }}
                    className={`flex gap-4 p-5 transition hover:bg-white/[0.04] ${
                      !notification.isRead ? "bg-amber-400/[0.03]" : ""
                    }`}
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-400/10 text-amber-400">
                      <Icon size={21} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold">
                          {notification.title || "Notification"}
                        </h3>

                        {!notification.isRead && (
                          <span className="rounded-full bg-amber-400/10 px-2 py-1 text-[10px] font-semibold text-amber-400">
                            NEW
                          </span>
                        )}
                      </div>

                      <p className="mt-2 text-sm leading-6 text-gray-400">
                        {notification.message || notification.body || ""}
                      </p>

                      <p className="mt-3 text-xs text-gray-500">
                        {formatDate(notification.createdAt)}
                      </p>
                    </div>

                    {!notification.isRead && (
                      <button
                        type="button"
                        onClick={() => markAsRead(notification._id)}
                        title="Mark as read"
                        aria-label="Mark as read"
                        className="h-10 w-10 shrink-0 rounded-full text-gray-400 transition hover:bg-amber-400/10 hover:text-amber-400"
                      >
                        <FiCheck className="mx-auto" size={19} />
                      </button>
                    )}
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
