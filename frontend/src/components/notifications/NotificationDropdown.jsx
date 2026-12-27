"use client";

import Link from "next/link";
import { motion } from "framer-motion";

import { useNotifications } from "@/context/NotificationContext";

export default function NotificationDropdown({ onClose }) {
  const {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    markAllAsRead,
  } = useNotifications();

  const handleNotificationClick = async (notification) => {
    if (!notification.isRead) {
      await markAsRead(notification._id);
    }

    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -10, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.96 }}
      className="absolute right-0 top-14 z-50 w-[340px] max-w-[90vw] overflow-hidden rounded-2xl border border-[#E7E1D5] bg-[#FAF5E9] shadow-2xl"
    >
      <div className="flex items-center justify-between border-b border-[#E7E1D5] p-4">
        <h3 className="font-bold text-[#173B26]">
          Notifications
        </h3>

        {unreadCount > 0 && (
          <button
            onClick={markAllAsRead}
            className="text-xs font-semibold text-[#009B4D]"
          >
            Mark all read
          </button>
        )}
      </div>

      <div className="max-h-[350px] overflow-y-auto">
        {loading ? (
          <p className="p-6 text-center text-gray-500">
            Loading notifications...
          </p>
        ) : notifications.length === 0 ? (
          <p className="p-6 text-center text-gray-500">
            You're all caught up!
          </p>
        ) : (
          notifications.slice(0, 6).map((item) => (
            <Link
              href={item.link || "/notifications"}
              key={item._id}
              onClick={() => handleNotificationClick(item)}
              className={`block border-b border-[#E7E1D5] p-4 transition hover:bg-[#F0EBDD] ${
                !item.isRead ? "bg-[#EAF5EC]" : ""
              }`}
            >
              <p className="font-semibold text-[#173B26]">
                {item.title}
              </p>

              <p className="mt-1 text-sm text-gray-600">
                {item.message}
              </p>

              <p className="mt-2 text-xs text-gray-400">
                {new Date(item.createdAt).toLocaleString()}
              </p>
            </Link>
          ))
        )}
      </div>

      <Link
        href="/notifications"
        onClick={onClose}
        className="block bg-[#009B4D] p-3 text-center text-sm font-semibold text-white hover:bg-[#007C3D]"
      >
        View all notifications
      </Link>
    </motion.div>
  );
}