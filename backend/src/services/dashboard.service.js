import User from "../models/User.model.js";
import Song from "../models/Song.model.js";
import Category from "../models/Category.model.js";
import Video from "../models/Video.model.js";
import Subscription from "../models/Subscription.model.js";
import Payment from "../models/Payment.model.js";

export const getDashboardStats = async () => {
  const now = new Date();

  const [
    totalUsers,
    totalSongs,
    totalCategories,
    totalVideos,
    activeSubscriptions,
    revenueResult,
  ] = await Promise.all([
    User.countDocuments({
      role: "user",
    }),

    Song.countDocuments(),

    Category.countDocuments(),

    Video.countDocuments(),

    Subscription.countDocuments({
      status: "active",
      startDate: { $lte: now },
      endDate: { $gt: now },
    }),

    Payment.aggregate([
      {
        $match: {
          status: "success",
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$amount" },
        },
      },
    ]),
  ]);

  return {
    totalUsers,
    totalSongs,
    totalCategories,
    totalVideos,
    activeSubscriptions,
    totalRevenue: revenueResult[0]?.totalRevenue || 0,
    currency: "INR",
  };
};