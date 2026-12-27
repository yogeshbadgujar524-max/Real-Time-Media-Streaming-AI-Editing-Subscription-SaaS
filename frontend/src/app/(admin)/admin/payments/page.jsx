
"use client";

import { useCallback, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiCreditCard,
  FiCheckCircle,
  FiClock,
  FiXCircle,
  FiRefreshCw,
  FiSearch,
  FiEye,
  FiChevronLeft,
  FiChevronRight,
  FiX,
  FiDollarSign,
  FiUser,
  FiCalendar,
  FiHash,
  FiShield,
} from "react-icons/fi";

import api from "@/lib/axios";
import toast from "react-hot-toast";

const STATUS_STYLES = {
  created: "bg-amber-50 text-amber-700 border-amber-200",
  success: "bg-emerald-50 text-emerald-700 border-emerald-200",
  failed: "bg-red-50 text-red-700 border-red-200",
  refunded: "bg-purple-50 text-purple-700 border-purple-200",
};

const formatCurrency = (amount, currency = "INR") =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount || 0);

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const StatCard = ({ title, value, icon: Icon, color, loading }) => (
  <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
    <div className="flex items-center justify-between">
      <p className="text-sm font-medium text-stone-500">{title}</p>
      <div className={`rounded-xl p-3 ${color}`}>
        <Icon size={19} />
      </div>
    </div>

    <div className="mt-4">
      {loading ? (
        <div className="h-8 w-28 animate-pulse rounded-lg bg-stone-100" />
      ) : (
        <h3 className="text-2xl font-bold text-stone-900">
          {value}
        </h3>
      )}
    </div>
  </div>
);

const StatusBadge = ({ status }) => (
  <span
    className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold capitalize ${
      STATUS_STYLES[status] || "bg-stone-100 text-stone-600"
    }`}
  >
    {status || "unknown"}
  </span>
);

export default function AdminPaymentsPage() {
  const [stats, setStats] = useState(null);
  const [payments, setPayments] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const [selectedPayment, setSelectedPayment] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const fetchStats = useCallback(async () => {
    try {
      setStatsLoading(true);

      const response = await api.get("/admin/payments/stats");
      setStats(response.data.data);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to load payment statistics"
      );
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const fetchPayments = useCallback(async () => {
    try {
      setLoading(true);

      const response = await api.get("/admin/payments", {
        params: {
          page,
          limit: 10,
          search,
          status,
        },
      });

      const result = response.data.data;

      setPayments(result.payments || []);
      setPagination(result.pagination);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to load payments"
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPayments();
    }, 350);

    return () => clearTimeout(timer);
  }, [fetchPayments]);

  const openPaymentDetails = async (paymentId) => {
    try {
      setDetailsLoading(true);
      setSelectedPayment(null);

      const response = await api.get(
        `/admin/payments/${paymentId}`
      );

      setSelectedPayment(response.data.data);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to load payment details"
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatus = (value) => {
    setStatus(value);
    setPage(1);
  };

  const closeModal = () => {
    setSelectedPayment(null);
    setDetailsLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#f8f7f5] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-7">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-amber-700">
              Administration
            </p>

            <h1 className="mt-1 text-2xl font-bold text-stone-900 sm:text-3xl">
              Payment Management
            </h1>

            <p className="mt-2 text-sm text-stone-500">
              Monitor transactions and payment activity.
            </p>
          </div>

          <button
            onClick={() => {
              fetchStats();
              fetchPayments();
            }}
            disabled={loading || statsLoading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm font-semibold text-stone-700 shadow-sm transition hover:bg-stone-50 disabled:opacity-50"
          >
            <FiRefreshCw
              className={
                loading || statsLoading ? "animate-spin" : ""
              }
            />
            Refresh
          </button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <StatCard
            title="Total Payments"
            value={stats?.total ?? 0}
            icon={FiCreditCard}
            color="bg-stone-100 text-stone-700"
            loading={statsLoading}
          />

          <StatCard
            title="Successful"
            value={stats?.success ?? 0}
            icon={FiCheckCircle}
            color="bg-emerald-50 text-emerald-600"
            loading={statsLoading}
          />

          <StatCard
            title="Created"
            value={stats?.created ?? 0}
            icon={FiClock}
            color="bg-amber-50 text-amber-600"
            loading={statsLoading}
          />

          <StatCard
            title="Failed"
            value={stats?.failed ?? 0}
            icon={FiXCircle}
            color="bg-red-50 text-red-600"
            loading={statsLoading}
          />

          <StatCard
            title="Refunded"
            value={stats?.refunded ?? 0}
            icon={FiRefreshCw}
            color="bg-purple-50 text-purple-600"
            loading={statsLoading}
          />
        </div>

        {/* Successful amount */}
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-4">
            <div className="rounded-2xl bg-emerald-50 p-4 text-emerald-600">
              <FiDollarSign size={25} />
            </div>

            <div>
              <p className="text-sm font-medium text-stone-500">
                Successful Payment Amount
              </p>

              <h2 className="mt-1 text-2xl font-bold text-stone-900">
                {statsLoading
                  ? "Loading..."
                  : formatCurrency(stats?.successfulAmount)}
              </h2>

              <p className="mt-1 text-xs text-stone-400">
                Sum of payment records marked successful.
              </p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-3 lg:flex-row">
            <div className="relative flex-1">
              <FiSearch
                className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400"
                size={18}
              />

              <input
                type="text"
                value={search}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Search customer, order ID or payment ID..."
                className="w-full rounded-xl border border-stone-200 bg-stone-50 py-3 pl-11 pr-4 text-sm text-stone-800 outline-none transition focus:border-amber-400 focus:bg-white"
              />
            </div>

            <select
              value={status}
              onChange={(e) => handleStatus(e.target.value)}
              className="rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-700 outline-none focus:border-amber-400"
            >
              <option value="">All Payments</option>
              <option value="created">Created</option>
              <option value="success">Successful</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>
        </div>

        {/* Payment table */}
        <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4">
            <div>
              <h2 className="font-bold text-stone-900">
                All Transactions
              </h2>

              <p className="mt-1 text-xs text-stone-500">
                {pagination.total || 0} payment records
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left">
              <thead className="bg-stone-50 text-xs uppercase tracking-wider text-stone-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">Customer</th>
                  <th className="px-5 py-4 font-semibold">Order ID</th>
                  <th className="px-5 py-4 font-semibold">Plan</th>
                  <th className="px-5 py-4 font-semibold">Amount</th>
                  <th className="px-5 py-4 font-semibold">Provider</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 font-semibold">Date</th>
                  <th className="px-5 py-4 text-right font-semibold">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-stone-100">
                {loading ? (
                  <tr>
                    <td
                      colSpan="8"
                      className="px-5 py-16 text-center text-sm text-stone-500"
                    >
                      Loading payments...
                    </td>
                  </tr>
                ) : payments.length === 0 ? (
                  <tr>
                    <td
                      colSpan="8"
                      className="px-5 py-16 text-center"
                    >
                      <FiCreditCard
                        className="mx-auto mb-3 text-stone-300"
                        size={32}
                      />

                      <p className="font-semibold text-stone-700">
                        No payments found
                      </p>

                      <p className="mt-1 text-sm text-stone-400">
                        Try changing your search or filters.
                      </p>
                    </td>
                  </tr>
                ) : (
                  payments.map((payment) => (
                    <motion.tr
                      key={payment._id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="transition hover:bg-stone-50"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {payment.user?.avatar ? (
                            <img
                              src={payment.user.avatar}
                              alt=""
                              className="h-10 w-10 rounded-full object-cover"
                            />
                          ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-50 text-amber-700">
                              <FiUser />
                            </div>
                          )}

                          <div>
                            <p className="font-semibold text-stone-800">
                              {payment.user?.name || "Unknown User"}
                            </p>

                            <p className="text-xs text-stone-400">
                              {payment.user?.email || "—"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <p className="max-w-[170px] truncate font-mono text-xs text-stone-600">
                          {payment.orderId}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span className="font-medium capitalize text-stone-700">
                          {payment.plan?.name || "—"}
                        </span>
                      </td>

                      <td className="px-5 py-4 font-semibold text-stone-800">
                        {formatCurrency(
                          payment.amount,
                          payment.currency
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <span className="rounded-lg bg-stone-100 px-2.5 py-1 text-xs font-semibold uppercase text-stone-600">
                          {payment.provider}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={payment.status} />
                      </td>

                      <td className="px-5 py-4 text-sm text-stone-500">
                        {formatDate(payment.createdAt)}
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() =>
                            openPaymentDetails(payment._id)
                          }
                          className="inline-flex items-center gap-2 rounded-lg border border-stone-200 px-3 py-2 text-xs font-semibold text-stone-700 transition hover:border-amber-300 hover:bg-amber-50 hover:text-amber-700"
                        >
                          <FiEye size={14} />
                          Details
                        </button>
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex flex-col items-center justify-between gap-3 border-t border-stone-100 px-5 py-4 sm:flex-row">
            <p className="text-sm text-stone-500">
              Showing{" "}
              {payments.length > 0
                ? (page - 1) * 10 + 1
                : 0}
              {" "}to{" "}
              {(page - 1) * 10 + payments.length}
              {" "}of {pagination.total || 0}
            </p>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={!pagination.hasPreviousPage || loading}
                className="rounded-lg border border-stone-200 p-2 text-stone-600 transition hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <FiChevronLeft />
              </button>

              <span className="px-3 text-sm font-medium text-stone-700">
                Page {pagination.page || page} of{" "}
                {pagination.totalPages || 1}
              </span>

              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={!pagination.hasNextPage || loading}
                className="rounded-lg border border-stone-200 p-2 text-stone-600 transition hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <FiChevronRight />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Payment details modal */}
      <AnimatePresence>
        {(selectedPayment || detailsLoading) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeModal}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.98 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-stone-100 px-6 py-5">
                <div>
                  <h2 className="text-lg font-bold text-stone-900">
                    Payment Details
                  </h2>
                  <p className="mt-1 text-xs text-stone-500">
                    Transaction information
                  </p>
                </div>

                <button
                  onClick={closeModal}
                  className="rounded-lg p-2 text-stone-500 hover:bg-stone-100"
                >
                  <FiX size={20} />
                </button>
              </div>

              {detailsLoading ? (
                <div className="p-12 text-center text-sm text-stone-500">
                  Loading payment details...
                </div>
              ) : selectedPayment && (
                <div className="space-y-6 p-6">
                  <div className="flex flex-col justify-between gap-4 rounded-xl bg-stone-50 p-5 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-sm text-stone-500">
                        Payment Amount
                      </p>

                      <h3 className="mt-1 text-3xl font-bold text-stone-900">
                        {formatCurrency(
                          selectedPayment.amount,
                          selectedPayment.currency
                        )}
                      </h3>
                    </div>

                    <StatusBadge status={selectedPayment.status} />
                  </div>

                  <div>
                    <h3 className="mb-3 font-bold text-stone-900">
                      Customer Information
                    </h3>

                    <div className="grid gap-3 rounded-xl border border-stone-200 p-4 sm:grid-cols-2">
                      <DetailItem
                        icon={FiUser}
                        label="Name"
                        value={selectedPayment.user?.name}
                      />

                      <DetailItem
                        icon={FiUser}
                        label="Username"
                        value={selectedPayment.user?.username}
                      />

                      <DetailItem
                        icon={FiCreditCard}
                        label="Email"
                        value={selectedPayment.user?.email}
                      />

                      <DetailItem
                        icon={FiShield}
                        label="Account Status"
                        value={
                          selectedPayment.user?.isBlocked
                            ? "Blocked"
                            : "Active"
                        }
                      />
                    </div>
                  </div>

                  <div>
                    <h3 className="mb-3 font-bold text-stone-900">
                      Transaction Information
                    </h3>

                    <div className="grid gap-3 rounded-xl border border-stone-200 p-4 sm:grid-cols-2">
                      <DetailItem
                        icon={FiHash}
                        label="Order ID"
                        value={selectedPayment.orderId}
                      />

                      <DetailItem
                        icon={FiHash}
                        label="Provider Payment ID"
                        value={selectedPayment.providerPaymentId}
                      />

                      <DetailItem
                        icon={FiCreditCard}
                        label="Provider"
                        value={selectedPayment.provider}
                      />

                      <DetailItem
                        icon={FiCalendar}
                        label="Created At"
                        value={formatDate(selectedPayment.createdAt)}
                      />

                      <DetailItem
                        icon={FiCalendar}
                        label="Verified At"
                        value={formatDate(selectedPayment.verifiedAt)}
                      />

                      <DetailItem
                        icon={FiDollarSign}
                        label="Currency"
                        value={selectedPayment.currency}
                      />
                    </div>
                  </div>

                  <div>
                    <h3 className="mb-3 font-bold text-stone-900">
                      Plan Information
                    </h3>

                    <div className="rounded-xl border border-stone-200 p-4">
                      <p className="font-bold capitalize text-stone-900">
                        {selectedPayment.plan?.name || "Plan unavailable"}
                      </p>

                      <p className="mt-1 text-sm text-stone-500">
                        Duration:{" "}
                        {selectedPayment.plan?.durationDays ?? "—"} days
                      </p>

                      <p className="mt-1 text-sm text-stone-500">
                        Plan price:{" "}
                        {formatCurrency(
                          selectedPayment.plan?.price
                        )}
                      </p>
                    </div>
                  </div>

                  {selectedPayment.subscription && (
                    <div>
                      <h3 className="mb-3 font-bold text-stone-900">
                        Linked Subscription
                      </h3>

                      <div className="rounded-xl border border-stone-200 p-4">
                        <StatusBadge
                          status={selectedPayment.subscription.status}
                        />

                        <p className="mt-3 text-sm text-stone-600">
                          Start:{" "}
                          {formatDate(
                            selectedPayment.subscription.startDate
                          )}
                        </p>

                        <p className="mt-1 text-sm text-stone-600">
                          End:{" "}
                          {formatDate(
                            selectedPayment.subscription.endDate
                          )}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function DetailItem({ icon: Icon, label, value }) {
  return (
    <div className="min-w-0">
      <p className="flex items-center gap-2 text-xs text-stone-400">
        <Icon size={13} />
        {label}
      </p>

      <p className="mt-1 break-words text-sm font-semibold text-stone-800">
        {value || "—"}
      </p>
    </div>
  );
}
