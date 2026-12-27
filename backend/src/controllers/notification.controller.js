
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";

import {
  paginationSchema,
  notificationIdSchema,
} from "../validators/notification.validator.js";

import {
  getUserNotifications,
  getUnreadCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "../services/notification.service.js";

// GET /api/notifications
export const getNotifications = asyncHandler(
  async (req, res) => {
    const { page, limit } = paginationSchema.parse(req.query);

    const result = await getUserNotifications(
      req.user._id,
      page,
      limit
    );

    res.status(200).json(
      new ApiResponse(
        200,
        "Notifications fetched successfully",
        result
      )
    );
  }
);

// GET /api/notifications/unread-count
export const getUnreadNotificationsCount = asyncHandler(
  async (req, res) => {
    const count = await getUnreadCount(req.user._id);

    res.status(200).json(
      new ApiResponse(
        200,
        "Unread count fetched successfully",
        { count }
      )
    );
  }
);

// PATCH /api/notifications/:id/read
export const markNotificationRead = asyncHandler(
  async (req, res) => {
    const { id } = notificationIdSchema.parse(req.params);

    const notification = await markNotificationAsRead(
      req.user._id,
      id
    );

    res.status(200).json(
      new ApiResponse(
        200,
        "Notification marked as read",
        notification
      )
    );
  }
);

// PATCH /api/notifications/read-all
export const markAllNotificationsRead = asyncHandler(
  async (req, res) => {
    const result = await markAllNotificationsAsRead(
      req.user._id
    );

    res.status(200).json(
      new ApiResponse(
        200,
        "All notifications marked as read",
        result
      )
    );
  }
);
