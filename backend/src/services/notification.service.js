import Notification from "../models/Notification.model.js";
import ApiError from "../utils/ApiError.js";

import { getIO } from "../sockets/notification.socket.js";

export const createNotification = async ({
  userId,
  title,
  message,
  type = "system",
  link = "",
}) => {
  const notification = await Notification.create({
    user: userId,
    title,
    message,
    type,
    link,
  });

  // Save first, then send the real-time event.
  getIO()
    .to(`user:${userId.toString()}`)
    .emit("notification:new", notification);

  return notification;
};

export const getUserNotifications = async (
  userId,
  page = 1,
  limit = 20
) => {
  const skip = (page - 1) * limit;

  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find({ user: userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),

    Notification.countDocuments({ user: userId }),

    Notification.countDocuments({
      user: userId,
      isRead: false,
    }),
  ]);

  return {
    notifications,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
    unreadCount,
  };
};

export const getUnreadCount = async (userId) => {
  return Notification.countDocuments({
    user: userId,
    isRead: false,
  });
};

export const markNotificationAsRead = async (
  userId,
  notificationId
) => {
  const notification = await Notification.findOneAndUpdate(
    {
      _id: notificationId,
      user: userId,
    },
    {
      $set: { isRead: true },
    },
    { new: true }
  );

  if (!notification) {
    throw new ApiError(404, "Notification not found");
  }

  return notification;
};

export const markAllNotificationsAsRead = async (userId) => {
  const result = await Notification.updateMany(
    {
      user: userId,
      isRead: false,
    },
    {
      $set: { isRead: true },
    }
  );

  return {
    modifiedCount: result.modifiedCount,
  };
};