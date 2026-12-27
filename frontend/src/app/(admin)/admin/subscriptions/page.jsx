
"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import {
  FiSearch,
  FiCreditCard,
  FiRefreshCw,
  FiEye,
  FiX,
  FiChevronLeft,
  FiChevronRight,
  FiCalendar,
  FiUser,
  FiCheckCircle,
  FiClock,
  FiAlertCircle,
  FiShield,
  FiDollarSign,
  FiMail,
  FiRepeat,
} from "react-icons/fi";

import { FaArrowCircleLeft } from "react-icons/fa";
import Link from "next/link";
import api from "@/lib/axios";

const PAGE_SIZE = 10;

const STATUS_OPTIONS = [
  { value: "", label: "All subscriptions" },
  { value: "pending", label: "Pending" },
  { value: "active", label: "Active" },
  { value: "expired", label: "Expired" },
  { value: "cancelled", label: "Cancelled" },
];

function getPayload(response) {
  return response?.data?.data ?? response?.data ?? {};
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

function formatCurrency(amount) {
  if (amount === undefined || amount === null) return "—";

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function getInitials(name = "") {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "U"
  );
}

function getStatusStyles(status) {
  const styles = {
    active: "bg-emerald-100 text-emerald-700",
    pending: "bg-amber-100 text-amber-800",
    expired: "bg-gray-100 text-gray-600",
    cancelled: "bg-red-100 text-red-700",
  };

  return styles[status] || "bg-gray-100 text-gray-600";
}

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${
        getStatusStyles(status)
      }`}
    >
      {status || "Unknown"}
    </span>
  );
}

export default function AdminSubscriptionsPage() {
  const [subscriptions, setSubscriptions] = useState([]);

  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    pending: 0,
    expired: 0,
    cancelled: 0,
    activePlanValue: 0,
  });

  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedSubscription, setSelectedSubscription] =
    useState(null);

  const [detailsLoading, setDetailsLoading] = useState(false);

  const fetchStats = useCallback(async () => {
    setStatsLoading(true);

    try {
      const response = await api.get(
        "/admin/subscriptions/stats"
      );

      const payload = getPayload(response);

      setStats({
        total: Number(payload.total || 0),
        active: Number(payload.active || 0),
        pending: Number(payload.pending || 0),
        expired: Number(payload.expired || 0),
        cancelled: Number(payload.cancelled || 0),
        activePlanValue: Number(payload.activePlanValue || 0),
      });
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Unable to load subscription statistics."
      );
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const fetchSubscriptions = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/admin/subscriptions", {
        params: {
          page,
          limit: PAGE_SIZE,
          search: search || undefined,
          status: status || undefined,
        },
      });

      const payload = getPayload(response);

      const records = Array.isArray(payload)
        ? payload
        : payload.subscriptions || [];

      const meta = payload.pagination || {};

      setSubscriptions(records);

      setPagination({
        page: Number(meta.page || page),
        totalPages: Math.max(1, Number(meta.totalPages || 1)),
        total: Number(meta.total || records.length),
      });
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Unable to load subscriptions. Please check the admin subscription API."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    fetchSubscriptions();
  }, [fetchSubscriptions]);

  const refreshAll = () => {
    fetchStats();
    fetchSubscriptions();
  };

  const handleSearch = (event) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const handleStatusFilter = (value) => {
    setStatus(value);
    setPage(1);
  };

  const clearFilters = () => {
    setSearchInput("");
    setSearch("");
    setStatus("");
    setPage(1);
  };

  const openDetails = async (subscription) => {
    const subscriptionId = subscription._id || subscription.id;

    if (!subscriptionId) return;

    setSelectedSubscription(subscription);
    setDetailsLoading(true);

    try {
      const response = await api.get(
        `/admin/subscriptions/${subscriptionId}`
      );

      setSelectedSubscription(getPayload(response));
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Unable to load subscription details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f7f5] px-4 py-6 text-gray-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <Link href="/admin">
          <div className="flex items-center gap-2 text-gray-700 transition hover:text-amber-700">
            <FaArrowCircleLeft size={18} />
            <h4>Back</h4>
          </div>
        </Link>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="m-5 mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
        >
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-amber-700">
              <FiShield />
              Administration
              <span className="text-gray-400">/</span>
              Subscriptions
            </div>

            <h1 className="text-3xl font-bold tracking-tight">
              Subscription Management
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Monitor memberships, subscription plans and account access.
            </p>
          </div>

          <button
            onClick={refreshAll}
            disabled={loading || statsLoading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold shadow-sm transition hover:bg-gray-50 disabled:opacity-50"
          >
            <FiRefreshCw
              className={
                loading || statsLoading ? "animate-spin" : ""
              }
            />
            Refresh subscriptions
          </button>
        </motion.div>

        {/* Error */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-5 flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              <span className="flex items-center gap-2">
                <FiAlertCircle className="shrink-0" />
                {error}
              </span>

              <button
                onClick={() => setError("")}
                aria-label="Dismiss error"
              >
                <FiX />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Statistics */}
        <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <SummaryCard
            title="Total subscriptions"
            value={stats.total}
            icon={<FiCreditCard />}
            description="All registered subscriptions"
            loading={statsLoading}
          />

          <SummaryCard
            title="Active subscriptions"
            value={stats.active}
            icon={<FiCheckCircle />}
            description="Currently active memberships"
            loading={statsLoading}
          />

          <SummaryCard
            title="Pending subscriptions"
            value={stats.pending}
            icon={<FiClock />}
            description="Awaiting activation"
            loading={statsLoading}
          />

          <SummaryCard
            title="Expired subscriptions"
            value={stats.expired}
            icon={<FiCalendar />}
            description="Membership period completed"
            loading={statsLoading}
          />

          <SummaryCard
            title="Cancelled subscriptions"
            value={stats.cancelled}
            icon={<FiX />}
            description="Cancelled memberships"
            loading={statsLoading}
          />

          <SummaryCard
            title="Active plan value"
            value={formatCurrency(stats.activePlanValue)}
            icon={<FiDollarSign />}
            description="Listed plan prices of active subscriptions"
            loading={statsLoading}
          />
        </div>

        {/* Filters */}
        <div className="mb-5 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
          <form
            onSubmit={handleSearch}
            className="flex flex-col gap-3 lg:flex-row"
          >
            <div className="relative flex-1">
              <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

              <input
                value={searchInput}
                onChange={(event) =>
                  setSearchInput(event.target.value)
                }
                placeholder="Search by user name, username or email..."
                className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-amber-500 focus:bg-white"
              />
            </div>

            <select
              value={status}
              onChange={(event) =>
                handleStatusFilter(event.target.value)
              }
              className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-amber-500"
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <button
              type="submit"
              className="rounded-xl bg-gray-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-amber-700"
            >
              Search
            </button>

            <button
              type="button"
              onClick={clearFilters}
              className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
            >
              Clear
            </button>
          </form>
        </div>

        {/* Subscription table */}
        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-2 border-b border-gray-100 px-5 py-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-bold">All subscriptions</h2>
              <p className="mt-1 text-xs text-gray-500">
                View membership and plan information
              </p>
            </div>

            <span className="text-sm text-gray-500">
              {pagination.total} subscriptions found
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left">
              <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                <tr>
                  <th className="px-5 py-4">User</th>
                  <th className="px-5 py-4">Plan</th>
                  <th className="px-5 py-4">Price</th>
                  <th className="px-5 py-4">Start date</th>
                  <th className="px-5 py-4">Expiry date</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  Array.from({ length: 5 }).map((_, index) => (
                    <tr key={index}>
                      {Array.from({ length: 7 }).map((__, cell) => (
                        <td key={cell} className="px-5 py-5">
                          <div className="h-4 animate-pulse rounded bg-gray-100" />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : subscriptions.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-5 py-16 text-center">
                      <FiCreditCard className="mx-auto mb-3 text-3xl text-gray-300" />

                      <p className="font-semibold text-gray-700">
                        No subscriptions found
                      </p>

                      <p className="mt-1 text-sm text-gray-400">
                        Try changing your search or status filter.
                      </p>
                    </td>
                  </tr>
                ) : (
                  subscriptions.map((subscription, index) => {
                    const user = subscription.user || {};
                    const plan = subscription.plan || {};

                    return (
                      <motion.tr
                        key={subscription._id || subscription.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: index * 0.025 }}
                        className="transition hover:bg-gray-50"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-100 font-bold text-amber-800">
                              {getInitials(user.name)}
                            </div>

                            <div>
                              <p className="font-semibold text-gray-900">
                                {user.name || "Unknown user"}
                              </p>

                              <p className="mt-1 text-xs text-gray-500">
                                {user.email || "No email"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <span className="font-semibold capitalize text-gray-800">
                            {plan.name || "Unknown plan"}
                          </span>
                          <p className="mt-1 text-xs text-gray-400">
                            {plan.durationDays
                              ? `${plan.durationDays} days`
                              : "—"}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-sm font-medium text-gray-700">
                          {formatCurrency(plan.price)}
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-500">
                          {formatDate(subscription.startDate)}
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-500">
                          {formatDate(subscription.endDate)}
                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge status={subscription.status} />
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex justify-end">
                            <button
                              onClick={() => openDetails(subscription)}
                              title="View subscription details"
                              className="rounded-lg border border-gray-200 p-2.5 text-gray-600 transition hover:border-amber-300 hover:bg-amber-50 hover:text-amber-700"
                            >
                              <FiEye />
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
                onClick={() =>
                  setPage((current) => Math.max(1, current - 1))
                }
                className="rounded-lg border border-gray-200 p-2.5 text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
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
                className="rounded-lg border border-gray-200 p-2.5 text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Next page"
              >
                <FiChevronRight />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Subscription details modal */}
      <AnimatePresence>
        {selectedSubscription && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl"
            >
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold">
                    Subscription details
                  </h2>
                  <p className="mt-1 text-xs text-gray-400">
                    Complete membership information
                  </p>
                </div>

                <button
                  onClick={() => setSelectedSubscription(null)}
                  className="rounded-full p-2 text-gray-500 transition hover:bg-gray-100"
                  aria-label="Close modal"
                >
                  <FiX />
                </button>
              </div>

              {detailsLoading ? (
                <div className="space-y-4 py-8">
                  <div className="h-16 animate-pulse rounded-xl bg-gray-100" />
                  <div className="h-12 animate-pulse rounded-xl bg-gray-100" />
                  <div className="h-12 animate-pulse rounded-xl bg-gray-100" />
                  <div className="h-12 animate-pulse rounded-xl bg-gray-100" />
                </div>
              ) : (
                <>
                  <div className="mb-6 rounded-2xl bg-gray-50 p-5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-lg font-bold text-amber-800">
                        {getInitials(
                          selectedSubscription.user?.name
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="font-bold text-gray-900">
                          {selectedSubscription.user?.name ||
                            "Unknown user"}
                        </h3>

                        <p className="mt-1 break-all text-sm text-gray-500">
                          {selectedSubscription.user?.email || "—"}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4">
                      <StatusBadge
                        status={selectedSubscription.status}
                      />
                    </div>
                  </div>

                  <div className="mb-5 rounded-2xl border border-amber-100 bg-amber-50 p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
                      Subscription plan
                    </p>

                    <div className="mt-2 flex items-center justify-between gap-3">
                      <div>
                        <h3 className="text-xl font-bold capitalize text-gray-900">
                          {selectedSubscription.plan?.name ||
                            "Unknown plan"}
                        </h3>

                        <p className="mt-1 text-sm text-gray-500">
                          {selectedSubscription.plan?.durationDays
                            ? `${selectedSubscription.plan.durationDays} days`
                            : "Duration unavailable"}
                        </p>
                      </div>

                      <p className="text-xl font-bold text-amber-800">
                        {formatCurrency(
                          selectedSubscription.plan?.price
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <DetailRow
                      icon={<FiUser />}
                      label="Username"
                      value={
                        selectedSubscription.user?.username
                          ? `@${selectedSubscription.user.username}`
                          : "—"
                      }
                    />

                    <DetailRow
                      icon={<FiMail />}
                      label="Email"
                      value={selectedSubscription.user?.email}
                    />

                    <DetailRow
                      icon={<FiCreditCard />}
                      label="Subscription ID"
                      value={selectedSubscription._id}
                    />

                    <DetailRow
                      icon={<FiCalendar />}
                      label="Start date"
                      value={formatDate(
                        selectedSubscription.startDate
                      )}
                    />

                    <DetailRow
                      icon={<FiCalendar />}
                      label="End date"
                      value={formatDate(
                        selectedSubscription.endDate
                      )}
                    />

                    <DetailRow
                      icon={<FiRepeat />}
                      label="Auto renewal"
                      value={
                        selectedSubscription.autoRenew
                          ? "Enabled"
                          : "Disabled"
                      }
                    />

                    <DetailRow
                      icon={<FiCalendar />}
                      label="Created"
                      value={formatDate(
                        selectedSubscription.createdAt
                      )}
                    />

                    <DetailRow
                      icon={<FiCalendar />}
                      label="Last updated"
                      value={formatDate(
                        selectedSubscription.updatedAt
                      )}
                    />
                  </div>

                  {selectedSubscription.plan?.features?.length > 0 && (
                    <div className="mt-6 rounded-2xl border border-gray-100 p-5">
                      <h3 className="mb-3 font-bold">
                        Plan features
                      </h3>

                      <ul className="space-y-2">
                        {selectedSubscription.plan.features.map(
                          (feature, index) => (
                            <li
                              key={`${index}-${feature}`}
                              className="flex items-start gap-2 text-sm text-gray-600"
                            >
                              <FiCheckCircle className="mt-0.5 shrink-0 text-emerald-600" />
                              {feature}
                            </li>
                          )
                        )}
                      </ul>
                    </div>
                  )}
                </>
              )}

              <button
                onClick={() => setSelectedSubscription(null)}
                className="mt-7 w-full rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold transition hover:bg-gray-50"
              >
                Close
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SummaryCard({
  title,
  value,
  icon,
  description,
  loading,
}) {
  return (
    <motion.div
      whileHover={{ y: -3 }}
      className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
    >
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">
          {title}
        </p>

        <span className="rounded-xl bg-amber-50 p-3 text-lg text-amber-700">
          {icon}
        </span>
      </div>

      {loading ? (
        <div className="h-9 w-28 animate-pulse rounded bg-gray-100" />
      ) : (
        <p className="text-3xl font-bold tracking-tight">
          {value}
        </p>
      )}

      <p className="mt-2 text-xs text-gray-400">
        {description}
      </p>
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
