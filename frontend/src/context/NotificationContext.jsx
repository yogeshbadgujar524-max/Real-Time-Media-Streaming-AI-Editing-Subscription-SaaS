
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
} from "react";

import api from "@/lib/axios";
import {
  connectSocket,
  disconnectSocket,
} from "@/lib/socket";

const NotificationContext = createContext(null);

export function NotificationProvider({
  children,
  isAuthenticated = false,
}) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(Boolean(isAuthenticated));

  // Tracks whether the socket has connected at least once.
  const hasConnectedRef = useRef(false);

  const fetchNotifications = useCallback(async () => {
    if (!isAuthenticated) {
      setNotifications([]);
      setUnreadCount(0);
      setLoading(false);
      return;
    }

    try {
      const { data } = await api.get("/notifications");

      const result = data?.data;

      setNotifications(result?.notifications ?? []);
      setUnreadCount(result?.unreadCount ?? 0);
    } catch (error) {
      console.error("Notification fetch failed:", error);

      // Avoid showing stale private notifications after a session expires.
      if (error.response?.status === 401) {
        setNotifications([]);
        setUnreadCount(0);
      }
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) {
      setNotifications([]);
      setUnreadCount(0);
      setLoading(false);
      hasConnectedRef.current = false;

      disconnectSocket();
      return;
    }

    setLoading(true);

    // Fetch saved notification history on authentication.
    fetchNotifications();

    const socket = connectSocket();

    const handleNewNotification = (notification) => {
      if (!notification?._id) return;

      setNotifications((previous) => {
        const alreadyExists = previous.some(
          (item) => item._id === notification._id
        );

        // Ignore duplicate socket events.
        if (alreadyExists) return previous;

        if (!notification.isRead) {
          setUnreadCount((count) => count + 1);
        }

        return [notification, ...previous];
      });
    };

    const handleConnect = () => {
      // Refresh saved history after reconnection, not on first connection.
      if (hasConnectedRef.current) {
        fetchNotifications();
      }

      hasConnectedRef.current = true;
    };

    socket.on("notification:new", handleNewNotification);
    socket.on("connect", handleConnect);

    return () => {
      socket.off("notification:new", handleNewNotification);
      socket.off("connect", handleConnect);
      disconnectSocket();
    };
  }, [isAuthenticated, fetchNotifications]);

  const markAsRead = async (id) => {
    if (!isAuthenticated) return;

    try {
      await api.patch(`/notifications/${id}/read`);

      const existingNotification = notifications.find(
        (item) => item._id === id
      );

      setNotifications((previous) =>
        previous.map((item) =>
          item._id === id
            ? { ...item, isRead: true }
            : item
        )
      );

      // Decrement only if the notification was actually unread.
      if (existingNotification && !existingNotification.isRead) {
        setUnreadCount((count) => Math.max(0, count - 1));
      }
    } catch (error) {
      console.error(
        "Unable to mark notification as read:",
        error
      );
    }
  };

  const markAllAsRead = async () => {
    if (!isAuthenticated) return;

    try {
      await api.patch("/notifications/read-all");

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          isRead: true,
        }))
      );

      setUnreadCount(0);
    } catch (error) {
      console.error(
        "Unable to mark all notifications as read:",
        error
      );
    }
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        loading,
        markAsRead,
        markAllAsRead,
        fetchNotifications,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export const useNotifications = () => {
  const context = useContext(NotificationContext);

  if (!context) {
    throw new Error(
      "useNotifications must be used inside NotificationProvider"
    );
  }

  return context;
};
