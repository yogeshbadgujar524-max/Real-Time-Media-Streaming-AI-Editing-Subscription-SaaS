
"use client";

import { useCallback, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiSearch,
  FiUsers,
  FiRefreshCw,
  FiEye,
  FiLock,
  FiUnlock,
  FiX,
  FiChevronLeft,
  FiChevronRight,
  FiMail,
  FiCalendar,
  FiShield,
  FiAlertCircle,
  FiCheckCircle,
  FiUser,
} from "react-icons/fi";
import api from "@/lib/axios";
import { FaArrowCircleLeft } from "react-icons/fa";
import Link from "next/link";

const PAGE_SIZE = 10;

const getUsersEndpoint = () =>
  process.env.NEXT_PUBLIC_ADMIN_USERS_ENDPOINT || "/admin/users";

const getStatusEndpoint = (id) =>
  `/admin/users/${id}/status`;

function normalizeUsers(response) {
  const payload = response?.data?.data ?? response?.data ?? {};

  return {
    users: Array.isArray(payload)
      ? payload
      : payload.users ?? payload.results ?? [],
    pagination: payload.pagination ?? payload.meta ?? {},
  };
}

function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "U";
}

function formatDate(date) {
  if (!date) return "—";

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getSubscription(user) {
  return user.subscription?.planName
    || user.subscription?.plan?.name
    || user.plan?.name
    || (user.subscription?.status === "active" ? "Premium" : "Free");
}

function StatusBadge({ blocked, subscription }) {
  if (blocked) {
    return (
      <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">
        Blocked
      </span>
    );
  }

  if (
    subscription?.status === "active" ||
    subscription === "Premium"
  ) {
    return (
      <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
        Premium
      </span>
    );
  }

  return (
    <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
      Active
    </span>
  );
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    totalUsers: 0,
  });

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [notice, setNotice] = useState("");

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get(getUsersEndpoint(), {
        params: {
          page,
          limit: PAGE_SIZE,
          search: search || undefined,
        },
      });

      const result = normalizeUsers(response);

      setUsers(result.users);

      const meta = result.pagination;


      setPagination({
        page: Number(meta.currentPage ?? meta.page ?? page),
        totalPages: Math.max(
          1,
          Number(meta.totalPages ?? meta.pages ?? 1)
        ),
        totalUsers: Number(
          meta.totalUsers ?? meta.total ?? result.users.length
        ),
      });


    } catch (err) {
      setError(
        err?.response?.data?.message ||
        "Unable to load users. Please check the admin users API."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleSearch = (event) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const handleStatusChange = async (user) => {
    const userId = user._id || user.id;
    const currentlyBlocked = Boolean(
      user.isBlocked || user.status === "blocked"
    );

    const nextBlocked = !currentlyBlocked;

    const confirmed = window.confirm(
      nextBlocked
        ? `Are you sure you want to block ${user.name || "this user"}?`
        : `Unblock ${user.name || "this user"}?`
    );

    if (!confirmed) return;

    setUpdatingId(userId);
    setNotice("");

    try {
      await api.patch(getStatusEndpoint(userId), {
        isBlocked: nextBlocked,
      });

      setUsers((current) =>
        current.map((item) => {
          if ((item._id || item.id) !== userId) return item;

          return {
            ...item,
            isBlocked: nextBlocked,
            status: nextBlocked ? "blocked" : "active",
          };
        })
      );

      setSelectedUser((current) =>
        current && (current._id || current.id) === userId
          ? {
            ...current,
            isBlocked: nextBlocked,
            status: nextBlocked ? "blocked" : "active",
          }
          : current
      );

      setNotice(
        nextBlocked
          ? "User blocked successfully."
          : "User unblocked successfully."
      );
    } catch (err) {
      setError(
        err?.response?.data?.message ||
        "Unable to update this user's status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const activeUsers = users.filter(
    (user) => !user.isBlocked && user.status !== "blocked"
  ).length;

  const blockedUsers = users.length - activeUsers;

  return (
    <div className="min-h-screen bg-[#f8f7f5] px-4 py-6 text-gray-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        <Link href="/admin">
          <div className="flex gap-2 ">
            <FaArrowCircleLeft size={18} />
            <h4>Back</h4>
          </div>
        </Link>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center m-5"
        >

          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-amber-700">
              <FiShield />
              Administration
              <span className="text-gray-400">/</span>
              Users
            </div>

            <h1 className="text-3xl font-bold tracking-tight">
              User Management
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Manage registered members, account access and subscriptions.
            </p>
          </div>

          <button
            onClick={fetchUsers}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold shadow-sm transition hover:bg-gray-50 disabled:opacity-50"
          >
            <FiRefreshCw className={loading ? "animate-spin" : ""} />
            Refresh users
          </button>
        </motion.div>

        {/* Feedback */}
        <AnimatePresence>
          {notice && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-5 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
            >
              <span className="flex items-center gap-2">
                <FiCheckCircle />
                {notice}
              </span>
              <button onClick={() => setNotice("")} aria-label="Dismiss">
                <FiX />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {error && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <FiAlertCircle className="mt-0.5 shrink-0" />
            <div className="flex-1">{error}</div>
            <button onClick={() => setError("")} aria-label="Dismiss">
              <FiX />
            </button>
          </div>
        )}

        {/* Summary cards */}
        <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <SummaryCard
            title="Total registered"
            value={pagination.totalUsers}
            icon={<FiUsers />}
            description="Users matching current search"
          />
          <SummaryCard
            title="Active on this page"
            value={activeUsers}
            icon={<FiCheckCircle />}
            description="Accounts with access"
          />
          <SummaryCard
            title="Blocked on this page"
            value={blockedUsers}
            icon={<FiLock />}
            description="Accounts restricted"
          />
        </div>

        {/* Search */}
        <div className="mb-5 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
          <form
            onSubmit={handleSearch}
            className="flex flex-col gap-3 sm:flex-row"
          >
            <div className="relative flex-1">
              <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search by name or email..."
                className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-amber-500 focus:bg-white"
              />
            </div>

            <button
              type="submit"
              className="rounded-xl bg-gray-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-amber-700"
            >
              Search users
            </button>

            <button
              type="button"
              onClick={() => {
                setSearchInput("");
                setSearch("");
                setPage(1);
              }}
              className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
            >
              Clear
            </button>
          </form>
        </div>

        {/* User table */}
        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-2 border-b border-gray-100 px-5 py-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-bold">Registered users</h2>
              <p className="mt-1 text-xs text-gray-500">
                View and manage member accounts
              </p>
            </div>

            <span className="text-sm text-gray-500">
              {pagination.totalUsers} users found
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                <tr>
                  <th className="px-5 py-4">User</th>
                  <th className="px-5 py-4">Subscription</th>
                  <th className="px-5 py-4">Account status</th>
                  <th className="px-5 py-4">Joined</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  Array.from({ length: 5 }).map((_, index) => (
                    <tr key={index}>
                      {Array.from({ length: 5 }).map((__, cell) => (
                        <td key={cell} className="px-5 py-5">
                          <div className="h-4 animate-pulse rounded bg-gray-100" />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-5 py-16 text-center">
                      <FiUsers className="mx-auto mb-3 text-3xl text-gray-300" />
                      <p className="font-semibold text-gray-700">
                        No users found
                      </p>
                      <p className="mt-1 text-sm text-gray-400">
                        Try a different search term.
                      </p>
                    </td>
                  </tr>
                ) : (
                  users.map((user, index) => {
                    const userId = user._id || user.id;
                    const blocked = Boolean(
                      user.isBlocked || user.status === "blocked"
                    );

                    return (
                      <motion.tr
                        key={userId}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: index * 0.025 }}
                        className="transition hover:bg-gray-50"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-100 font-bold text-amber-800">
                              {getInitials(user.name || user.fullName)}
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900">
                                {user.name || user.fullName || "Unnamed user"}
                              </p>
                              <p className="mt-1 text-xs text-gray-500">
                                {user.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <span className="text-sm font-medium text-gray-700">
                            {getSubscription(user)}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge
                            blocked={blocked}
                            subscription={user.subscription}
                          />
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-500">
                          {formatDate(user.createdAt)}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => setSelectedUser(user)}
                              title="View user"
                              className="rounded-lg border border-gray-200 p-2.5 text-gray-600 transition hover:border-amber-300 hover:bg-amber-50 hover:text-amber-700"
                            >
                              <FiEye />
                            </button>

                            <button
                              onClick={() => handleStatusChange(user)}
                              disabled={updatingId === userId}
                              title={blocked ? "Unblock user" : "Block user"}
                              className={`rounded-lg border p-2.5 transition disabled:opacity-50 ${blocked
                                ? "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                                : "border-red-200 text-red-600 hover:bg-red-50"
                                }`}
                            >
                              {blocked ? <FiUnlock /> : <FiLock />}
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex flex-col justify-between gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center">
            <p className="text-sm text-gray-500">
              Page {pagination.page} of {pagination.totalPages}
            </p>

            <div className="flex items-center gap-2">
              <button
                disabled={page <= 1 || loading}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                className="rounded-lg border border-gray-200 p-2.5 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Previous page"
              >
                <FiChevronLeft />
              </button>

              <span className="min-w-10 text-center text-sm font-semibold">
                {pagination.page}
              </span>

              <button
                disabled={page >= pagination.totalPages || loading}
                onClick={() => setPage((current) => current + 1)}
                className="rounded-lg border border-gray-200 p-2.5 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Next page"
              >
                <FiChevronRight />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* User details modal */}
      <AnimatePresence>
        {selectedUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl"
            >
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-xl font-bold">User details</h2>
                <button
                  onClick={() => setSelectedUser(null)}
                  className="rounded-full p-2 text-gray-500 hover:bg-gray-100"
                  aria-label="Close modal"
                >
                  <FiX />
                </button>
              </div>

              <div className="mb-6 flex flex-col items-center rounded-2xl bg-gray-50 p-6">
                <div className="mb-3 flex h-20 w-20 items-center justify-center rounded-full bg-amber-100 text-2xl font-bold text-amber-800">
                  {getInitials(selectedUser.name || selectedUser.fullName)}
                </div>

                <h3 className="text-xl font-bold">
                  {selectedUser.name || selectedUser.fullName || "Unnamed user"}
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  {selectedUser.email}
                </p>

                <div className="mt-3">
                  <StatusBadge
                    blocked={
                      selectedUser.isBlocked ||
                      selectedUser.status === "blocked"
                    }
                    subscription={selectedUser.subscription}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <DetailRow
                  icon={<FiUser />}
                  label="User ID"
                  value={selectedUser._id || selectedUser.id}
                />
                <DetailRow
                  icon={<FiMail />}
                  label="Email"
                  value={selectedUser.email}
                />
                <DetailRow
                  icon={<FiCalendar />}
                  label="Registration date"
                  value={formatDate(selectedUser.createdAt)}
                />
                <DetailRow
                  icon={<FiShield />}
                  label="Role"
                  value={selectedUser.role || "user"}
                />
                <DetailRow
                  icon={<FiUsers />}
                  label="Subscription"
                  value={getSubscription(selectedUser)}
                />
                <DetailRow
                  icon={<FiCalendar />}
                  label="Subscription expiry"
                  value={formatDate(
                    selectedUser.subscription?.endDate ||
                    selectedUser.subscription?.expiresAt
                  )}
                />
              </div>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <button
                  onClick={() => handleStatusChange(selectedUser)}
                  disabled={
                    updatingId === (selectedUser._id || selectedUser.id)
                  }
                  className={`flex-1 rounded-xl px-4 py-3 text-sm font-semibold text-white disabled:opacity-50 ${selectedUser.isBlocked ||
                    selectedUser.status === "blocked"
                    ? "bg-emerald-600 hover:bg-emerald-700"
                    : "bg-red-600 hover:bg-red-700"
                    }`}
                >
                  {selectedUser.isBlocked ||
                    selectedUser.status === "blocked"
                    ? "Unblock account"
                    : "Block account"}
                </button>

                <button
                  onClick={() => setSelectedUser(null)}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold hover:bg-gray-50"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SummaryCard({ title, value, icon, description }) {
  return (
    <motion.div
      whileHover={{ y: -3 }}
      className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
    >
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <span className="rounded-xl bg-amber-50 p-3 text-lg text-amber-700">
          {icon}
        </span>
      </div>

      <p className="text-3xl font-bold tracking-tight">{value}</p>
      <p className="mt-2 text-xs text-gray-400">{description}</p>
    </motion.div>
  );
}

function DetailRow({ icon, label, value }) {
  return (
    <div className="flex items-start gap-3 border-b border-gray-100 pb-3 last:border-0">
      <span className="mt-0.5 text-gray-400">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-gray-400">{label}</p>
        <p className="mt-1 break-all text-sm font-medium text-gray-800">
          {value || "—"}
        </p>
      </div>
    </div>
  );
}
