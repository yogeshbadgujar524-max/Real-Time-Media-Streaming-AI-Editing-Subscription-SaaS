
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";

import {
  FiUsers,
  FiMusic,
  FiLayers,
  FiCreditCard,
  FiVideo,
  FiDollarSign,
  FiActivity,
  FiTrendingUp,
  FiArrowUpRight,
  FiClock,
  FiAlertCircle,
  FiRefreshCw,
  FiSearch,
  FiChevronRight,
  FiImage,
  FiFileText,
} from "react-icons/fi";

import api from "@/lib/axios";

const initialStats = [
  {
    label: "Total Users",
    value: "—",
    description: "Registered accounts",
    icon: FiUsers,
  },
  {
    label: "Total Songs",
    value: "—",
    description: "Music library",
    icon: FiMusic,
  },
  {
    label: "Categories",
    value: "—",
    description: "Wedding collections",
    icon: FiLayers,
  },
  {
    label: "Active Subscriptions",
    value: "—",
    description: "Current subscribers",
    icon: FiCreditCard,
  },
  {
    label: "Total Videos",
    value: "—",
    description: "Published videos",
    icon: FiVideo,
  },
  {
    label: "Total Revenue",
    value: "—",
    description: "Confirmed payments",
    icon: FiDollarSign,
  },
];

const quickActions = [
  {
    title: "Manage Users",
    description: "View accounts and permissions",
    href: "/admin/users",
    icon: FiUsers,
  },
  {
    title: "Manage Categories",
    description: "Create wedding collections",
    href: "/admin/categories",
    icon: FiLayers,
  },
  {
    title: "Manage Songs",
    description: "Update your music library",
    href: "/admin/songs",
    icon: FiMusic,
  },
  {
    title: "Manage Content",
    description: "Manage category videos",
    href: "/admin/content",
    icon: FiFileText,
  },
  {
    title: "Manage Gallery",
    description: "Upload and publish images",
    href: "/admin/gallery",
    icon: FiImage,
  },
  {
    title: "Subscriptions",
    description: "Manage premium members",
    href: "/admin/subscriptions",
    icon: FiCreditCard,
  },
  {
    title: "Payments",
    description: "View payment records",
    href: "/admin/payments",
    icon: FiDollarSign,
  },
];

function getPayload(response) {
  return response?.data?.data ?? response?.data ?? {};
}

function formatNumber(value) {
  if (value === undefined || value === null) return "—";

  return new Intl.NumberFormat("en-IN").format(
    Number(value) || 0
  );
}

function formatCurrency(value, currency = "INR") {
  if (value === undefined || value === null) return "—";

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function StatCard({ stat, index }) {
  const Icon = stat.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      className="group rounded-2xl border border-[#eae5d9] bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gray-500">
            {stat.label}
          </p>

          <h3 className="mt-3 text-3xl font-bold tracking-tight text-[#173c2b]">
            {stat.value}
          </h3>
        </div>

        <div className="rounded-xl bg-[#009B4D]/10 p-3 text-[#009B4D] transition group-hover:bg-[#009B4D] group-hover:text-white">
          <Icon size={21} />
        </div>
      </div>

      <div className="mt-5 flex items-center gap-2 border-t border-gray-100 pt-4">
        <FiActivity size={14} className="text-[#009B4D]" />

        <span className="text-xs text-gray-500">
          {stat.description}
        </span>
      </div>
    </motion.div>
  );
}

function DashboardTable({ items }) {
  if (!items.length) {
    return (
      <div className="py-14 text-center">
        <FiClock className="mx-auto text-3xl text-gray-300" />

        <p className="mt-3 text-sm font-semibold text-gray-600">
          No recent activity available
        </p>

        <p className="mt-1 text-xs text-gray-400">
          Activity will appear here when records are created.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] text-left">
        <thead>
          <tr className="border-b border-gray-100 text-xs uppercase tracking-wider text-gray-400">
            <th className="px-5 py-4 font-semibold">Activity</th>
            <th className="px-5 py-4 font-semibold">Type</th>
            <th className="px-5 py-4 font-semibold">Status</th>
            <th className="px-5 py-4 font-semibold">Date</th>
          </tr>
        </thead>

        <tbody>
          {items.map((item, index) => (
            <tr
              key={item._id || item.id || index}
              className="border-b border-gray-50 last:border-0 hover:bg-[#fafaf7]"
            >
              <td className="px-5 py-4">
                <p className="text-sm font-semibold text-[#173c2b]">
                  {item.title ||
                    item.description ||
                    item.name ||
                    "New activity"}
                </p>

                <p className="mt-1 text-xs text-gray-400">
                  {item.email ||
                    item.subtitle ||
                    item.user?.email ||
                    ""}
                </p>
              </td>

              <td className="px-5 py-4 text-sm text-gray-500">
                {item.type || item.action || "Update"}
              </td>

              <td className="px-5 py-4">
                <span className="rounded-full bg-[#009B4D]/10 px-3 py-1 text-xs font-semibold capitalize text-[#008744]">
                  {item.status || "Recorded"}
                </span>
              </td>

              <td className="px-5 py-4 text-xs text-gray-500">
                {formatDate(item.createdAt || item.date)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function AdminDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [dashboard, setDashboard] = useState({});
  const [search, setSearch] = useState("");

  const fetchDashboard = useCallback(async (isRefresh = false) => {
    try {
      setError("");

      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const endpoint =
        process.env.NEXT_PUBLIC_ADMIN_DASHBOARD_ENDPOINT ||
        "/admin/dashboard/stats";

      const response = await api.get(endpoint);

      setDashboard(getPayload(response));
    } catch (err) {
      const status = err?.response?.status;

      if (status === 401) {
        setError("Please log in with an administrator account.");
      } else if (status === 403) {
        setError(
          "Your account does not have administrator permission."
        );
      } else {
        setError(
          err?.response?.data?.message ||
            "Unable to load dashboard information."
        );
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const sourceStats =
    dashboard?.stats ??
    dashboard?.statistics ??
    dashboard;

  const stats = [
    {
      ...initialStats[0],
      value: formatNumber(
        sourceStats.totalUsers ??
          sourceStats.usersCount ??
          sourceStats.users
      ),
    },
    {
      ...initialStats[1],
      value: formatNumber(
        sourceStats.totalSongs ??
          sourceStats.songsCount ??
          sourceStats.songs
      ),
    },
    {
      ...initialStats[2],
      value: formatNumber(
        sourceStats.totalCategories ??
          sourceStats.categoriesCount ??
          sourceStats.categories
      ),
    },
    {
      ...initialStats[3],
      value: formatNumber(
        sourceStats.activeSubscriptions ??
          sourceStats.activeSubscriptionsCount
      ),
    },
    {
      ...initialStats[4],
      value: formatNumber(
        sourceStats.totalVideos ??
          sourceStats.videosCount ??
          sourceStats.videos
      ),
    },
    {
      ...initialStats[5],
      value: formatCurrency(
        sourceStats.totalRevenue ?? sourceStats.revenue ?? null,
        sourceStats.currency || "INR"
      ),
    },
  ];

  const activity =
    dashboard?.recentActivity ??
    dashboard?.recentActivities ??
    dashboard?.activities ??
    [];

  const filteredActivity = activity.filter((item) => {
    const query = search.toLowerCase();

    return [
      item.title,
      item.description,
      item.name,
      item.email,
      item.type,
      item.status,
    ]
      .filter(Boolean)
      .some((value) =>
        String(value).toLowerCase().includes(query)
      );
  });

  return (
    <div className="w-full space-y-8 text-[#173c2b]">

      {/* Welcome Section */}
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-[2rem] bg-[#103c29] p-7 text-white shadow-xl sm:p-9"
      >
        <div className="pointer-events-none absolute -right-10 -top-24 h-72 w-72 rounded-full border-[45px] border-white/[0.04]" />

        <div className="pointer-events-none absolute -bottom-32 right-48 h-72 w-72 rounded-full bg-[#FFCC00]/10 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-7 md:flex-row md:items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#FFCC00]">
              <FiTrendingUp />
              Admin Control Center
            </span>

            <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">
              Welcome to your
              <span className="block text-[#FFCC00]">
                Admin Workspace.
              </span>
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-white/65">
              Manage your music library, wedding collections,
              users, subscriptions and platform activity from
              one place.
            </p>
          </div>

          <Link
            href="/"
            className="inline-flex w-fit items-center gap-2 rounded-full bg-[#FFCC00] px-6 py-3 text-sm font-bold text-[#173c2b] transition hover:-translate-y-0.5 hover:bg-[#ffda42]"
          >
            Visit Website
            <FiArrowUpRight size={17} />
          </Link>
        </div>
      </motion.section>

      {/* Dashboard Error */}
      {error && (
        <div className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <FiAlertCircle
              className="mt-0.5 shrink-0 text-red-600"
              size={20}
            />

            <div>
              <p className="font-semibold text-red-800">
                Dashboard could not be loaded
              </p>

              <p className="mt-1 text-sm text-red-700">
                {error}
              </p>
            </div>
          </div>

          <button
            onClick={() => fetchDashboard()}
            className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      )}

      {/* Statistics */}
      <section>
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold">
              Platform Statistics
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Overview of your platform performance
            </p>
          </div>

          <button
            onClick={() => fetchDashboard(true)}
            disabled={refreshing}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#e5dfd1] bg-white px-4 py-2.5 text-sm font-semibold text-gray-600 shadow-sm transition hover:border-[#009B4D] hover:text-[#009B4D] disabled:opacity-50"
          >
            <FiRefreshCw
              className={refreshing ? "animate-spin" : ""}
              size={16}
            />
            Refresh
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {loading
            ? Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="h-36 animate-pulse rounded-2xl border border-[#eae5d9] bg-white"
                />
              ))
            : stats.map((stat, index) => (
                <StatCard
                  key={stat.label}
                  stat={stat}
                  index={index}
                />
              ))}
        </div>
      </section>

      {/* Recent Activity + Quick Actions */}
      <section className="grid gap-7 xl:grid-cols-[minmax(0,1fr)_320px]">

        {/* Recent Activity */}
        <div className="min-w-0 overflow-hidden rounded-2xl border border-[#eae5d9] bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <h2 className="text-lg font-bold">
                Recent Activity
              </h2>

              <p className="mt-1 text-xs text-gray-400">
                Latest updates across your platform
              </p>
            </div>

            <div className="relative">
              <FiSearch
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                size={16}
              />

              <input
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search activity..."
                className="w-full rounded-xl border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-[#009B4D] sm:w-56"
              />
            </div>
          </div>

          {loading ? (
            <div className="space-y-4 p-6">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-12 animate-pulse rounded-xl bg-gray-50"
                />
              ))}
            </div>
          ) : (
            <DashboardTable items={filteredActivity} />
          )}
        </div>

        {/* Quick Actions */}
        <div className="rounded-2xl border border-[#eae5d9] bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-bold">
            Quick Actions
          </h2>

          <p className="mt-1 text-xs text-gray-400">
            Quickly access admin management
          </p>

          <div className="mt-6 space-y-2">
            {quickActions.map((action) => {
              const Icon = action.icon;

              return (
                <Link
                  key={action.href}
                  href={action.href}
                  className="group flex items-center gap-3 rounded-xl border border-transparent p-3 transition hover:border-[#009B4D]/20 hover:bg-[#009B4D]/5"
                >
                  <div className="rounded-lg bg-[#009B4D]/10 p-2.5 text-[#009B4D]">
                    <Icon size={18} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[#173c2b]">
                      {action.title}
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                      {action.description}
                    </p>
                  </div>

                  <FiChevronRight
                    className="shrink-0 text-gray-300 transition group-hover:translate-x-1 group-hover:text-[#009B4D]"
                    size={17}
                  />
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#e5dfd1] py-5 text-center text-xs text-gray-400">
        © {new Date().getFullYear()} Rhythm & Frames. Admin Workspace.
      </footer>
    </div>
  );
}
