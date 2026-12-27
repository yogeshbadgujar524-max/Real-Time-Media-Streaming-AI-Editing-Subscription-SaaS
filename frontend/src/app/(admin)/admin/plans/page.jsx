
"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiX,
  FiSave,
  FiRefreshCw,
  FiCheckCircle,
  FiAlertCircle,
  FiCalendar,
  FiDollarSign,
  FiStar,
  FiToggleLeft,
  FiToggleRight,
} from "react-icons/fi";
import { FaArrowCircleLeft } from "react-icons/fa";
import Link from "next/link";
import api from "@/lib/axios";
import toast from "react-hot-toast";

const EMPTY_FORM = {
  name: "monthly",
  price: "",
  durationDays: "30",
  description: "",
  features: "",
  isActive: true,
};

function extractPlans(response) {
  const body = response?.data;

  const candidates = [
    body?.data?.plans,
    body?.data,
    body?.plans,
    body?.items,
    body?.message?.plans,
    body?.message,
  ];

  for (const candidate of candidates) {
    if (Array.isArray(candidate)) {
      return candidate;
    }
  }

  return [];
}

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));
}

export default function AdminPlansPage() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const fetchPlans = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/plans");
      const records = extractPlans(response);

      setPlans(records);
    } catch (err) {
      console.error("Plan loading error:", err);

      const message =
        err?.response?.data?.message ||
        "Unable to load subscription plans.";

      setError(
        typeof message === "string"
          ? message
          : "Unable to load subscription plans."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPlans();
  }, [fetchPlans]);

  const openCreateForm = () => {
    setEditingPlan(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  };

  const openEditForm = (plan) => {
    setEditingPlan(plan);

    setForm({
      name: plan.name || "monthly",
      price: String(plan.price ?? ""),
      durationDays: String(plan.durationDays ?? ""),
      description: plan.description || "",
      features: Array.isArray(plan.features)
        ? plan.features.join("\n")
        : "",
      isActive: plan.isActive !== false,
    });

    setShowForm(true);
  };

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSave = async (event) => {
    event.preventDefault();

    const price = Number(form.price);
    const durationDays = Number(form.durationDays);

    if (!Number.isFinite(price) || price < 0) {
      toast.error("Enter a valid plan price.");
      return;
    }

    if (
      !Number.isInteger(durationDays) ||
      durationDays <= 0
    ) {
      toast.error("Duration must be a positive whole number.");
      return;
    }

    const features = form.features
      .split("\n")
      .map((feature) => feature.trim())
      .filter(Boolean);

    const payload = {
      name: form.name,
      price,
      durationDays,
      description: form.description.trim(),
      features,
      isActive: form.isActive,
    };

    setSaving(true);

    try {
      if (editingPlan) {
        await api.patch(
          `/plans/${editingPlan._id}`,
          payload
        );

        toast.success("Plan updated successfully.");
      } else {
        await api.post("/plans", payload);

        toast.success("Plan created successfully.");
      }

      setShowForm(false);
      setEditingPlan(null);

      await fetchPlans();
    } catch (err) {
      console.error("Plan save error:", err);

      const message =
        err?.response?.data?.message ||
        "Unable to save plan.";

      toast.error(
        typeof message === "string"
          ? message
          : "Unable to save plan."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (plan) => {
    try {
      await api.patch(`/plans/${plan._id}`, {
        isActive: !plan.isActive,
      });

      toast.success(
        plan.isActive
          ? "Plan deactivated."
          : "Plan activated."
      );

      await fetchPlans();
    } catch (err) {
      console.error("Plan status error:", err);

      const message =
        err?.response?.data?.message ||
        "Unable to update plan status.";

      toast.error(
        typeof message === "string"
          ? message
          : "Unable to update plan status."
      );
    }
  };

  const handleDelete = async (plan) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete the ${plan.name} plan?`
    );

    if (!confirmed) return;

    setDeletingId(plan._id);

    try {
      await api.delete(`/plans/${plan._id}`);

      toast.success("Plan deleted successfully.");

      await fetchPlans();
    } catch (err) {
      console.error("Plan deletion error:", err);

      const message =
        err?.response?.data?.message ||
        "Unable to delete plan.";

      toast.error(
        typeof message === "string"
          ? message
          : "Unable to delete plan."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const activeCount = plans.filter(
    (plan) => plan.isActive
  ).length;

  const inactiveCount = plans.length - activeCount;

  return (
    <div className="min-h-screen bg-[#f8f7f5] px-4 py-6 text-gray-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        <Link
          href="/admin"
          className="inline-flex items-center gap-2 text-gray-700 transition hover:text-amber-700"
        >
          <FaArrowCircleLeft size={18} />
          <span>Back</span>
        </Link>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="my-7 flex flex-col justify-between gap-5 sm:flex-row sm:items-center"
        >
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-amber-700">
              <FiStar />
              Administration
              <span className="text-gray-400">/</span>
              Plans
            </div>

            <h1 className="text-3xl font-bold tracking-tight">
              Plan Management
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Create and manage your premium subscription plans.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={fetchPlans}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold transition hover:bg-gray-50 disabled:opacity-50"
            >
              <FiRefreshCw
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <button
              type="button"
              onClick={openCreateForm}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-800"
            >
              <FiPlus size={17} />
              Create Plan
            </button>
          </div>
        </motion.div>

        {/* Error */}
        {error && (
          <div className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <span className="flex items-center gap-2">
              <FiAlertCircle />
              {error}
            </span>

            <button onClick={() => setError("")}>
              <FiX />
            </button>
          </div>
        )}

        {/* Statistics */}
        <div className="mb-7 grid gap-4 sm:grid-cols-3">
          <SummaryCard
            title="Total Plans"
            value={plans.length}
            icon={<FiStar />}
          />

          <SummaryCard
            title="Active Plans"
            value={activeCount}
            icon={<FiCheckCircle />}
          />

          <SummaryCard
            title="Inactive Plans"
            value={inactiveCount}
            icon={<FiToggleLeft />}
          />
        </div>

        {/* Plans */}
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold">
              All Subscription Plans
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Manage the plans displayed on your premium page.
            </p>
          </div>

          <span className="text-sm text-gray-500">
            {plans.length} plans
          </span>
        </div>

        {loading ? (
          <div className="grid gap-5 md:grid-cols-2">
            {[1, 2].map((item) => (
              <div
                key={item}
                className="h-80 animate-pulse rounded-2xl bg-white"
              />
            ))}
          </div>
        ) : plans.length === 0 ? (
          <div className="rounded-2xl border border-gray-100 bg-white px-6 py-16 text-center shadow-sm">
            <FiStar className="mx-auto text-4xl text-gray-300" />

            <h3 className="mt-4 text-lg font-bold">
              No plans created yet
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Create your first premium subscription plan.
            </p>

            <button
              onClick={openCreateForm}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-amber-700 px-5 py-3 text-sm font-semibold text-white hover:bg-amber-800"
            >
              <FiPlus />
              Create First Plan
            </button>
          </div>
        ) : (
          <div className="grid items-stretch gap-5 md:grid-cols-2">
            {plans.map((plan, index) => (
              <motion.article
                key={plan._id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.06 }}
                className="flex flex-col rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="inline-flex rounded-lg bg-amber-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-800">
                      {plan.name}
                    </span>

                    <h3 className="mt-4 text-3xl font-bold text-gray-900">
                      {formatCurrency(plan.price)}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      {plan.durationDays} days validity
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${plan.isActive
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-gray-100 text-gray-600"
                      }`}
                  >
                    {plan.isActive ? "Active" : "Inactive"}
                  </span>
                </div>

                <p className="mt-5 min-h-12 text-sm leading-6 text-gray-500">
                  {plan.description || "No description provided."}
                </p>

                <div className="my-5 border-t border-gray-100" />

                <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-400">
                  Plan Features
                </h4>

                <ul className="flex-1 space-y-3">
                  {plan.features?.length > 0 ? (
                    plan.features.map((feature, featureIndex) => (
                      <li
                        key={`${plan._id}-${featureIndex}`}
                        className="flex items-start gap-2 text-sm text-gray-600"
                      >
                        <FiCheckCircle className="mt-0.5 shrink-0 text-emerald-600" />
                        {feature}
                      </li>
                    ))
                  ) : (
                    <li className="text-sm text-gray-400">
                      No features added.
                    </li>
                  )}
                </ul>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-5">
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(plan)}
                    className={`inline-flex items-center gap-2 text-xs font-semibold ${plan.isActive
                        ? "text-gray-500 hover:text-red-600"
                        : "text-emerald-700 hover:text-emerald-800"
                      }`}
                  >
                    {plan.isActive ? (
                      <FiToggleRight size={19} />
                    ) : (
                      <FiToggleLeft size={19} />
                    )}

                    {plan.isActive ? "Deactivate" : "Activate"}
                  </button>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => openEditForm(plan)}
                      title="Edit plan"
                      className="rounded-lg border border-blue-200 p-2.5 text-blue-600 transition hover:bg-blue-50"
                    >
                      <FiEdit2 />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(plan)}
                      disabled={deletingId === plan._id}
                      title="Delete plan"
                      className="rounded-lg border border-red-200 p-2.5 text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                    >
                      {deletingId === plan._id ? (
                        <FiRefreshCw className="animate-spin" />
                      ) : (
                        <FiTrash2 />
                      )}
                    </button>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      <AnimatePresence>
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              className="my-6 max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8"
            >
              <div className="mb-7 flex items-center justify-between">
                <div>
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-amber-700">
                    Premium Configuration
                  </p>

                  <h2 className="text-2xl font-bold">
                    {editingPlan ? "Edit Plan" : "Create Plan"}
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Configure your subscription package.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-full p-2 text-gray-500 hover:bg-gray-100"
                >
                  <FiX size={20} />
                </button>
              </div>

              <form onSubmit={handleSave} className="space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Plan Name
                  </label>

                  <select
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    disabled={Boolean(editingPlan)}
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-amber-500 disabled:bg-gray-100"
                  >
                    <option value="monthly">Monthly Plan</option>
                    <option value="yearly">Yearly Plan</option>
                  </select>

                  {editingPlan && (
                    <p className="mt-1 text-xs text-gray-400">
                      The existing plan type cannot be changed.
                    </p>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Price (INR)
                    </label>

                    <div className="relative">
                      <FiDollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

                      <input
                        type="number"
                        name="price"
                        min="0"
                        step="0.01"
                        value={form.price}
                        onChange={handleChange}
                        required
                        placeholder="499"
                        className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Duration (Days)
                    </label>

                    <div className="relative">
                      <FiCalendar className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

                      <input
                        type="number"
                        name="durationDays"
                        min="1"
                        step="1"
                        value={form.durationDays}
                        onChange={handleChange}
                        required
                        placeholder="30"
                        className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Description
                  </label>

                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows={3}
                    maxLength={500}
                    placeholder="Describe what users get with this subscription..."
                    className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-amber-500"
                  />

                  <p className="mt-1 text-right text-xs text-gray-400">
                    {form.description.length}/500
                  </p>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Plan Features
                  </label>

                  <textarea
                    name="features"
                    value={form.features}
                    onChange={handleChange}
                    rows={6}
                    placeholder={
                      "Unlimited premium wedding songs\nPremium wedding photography\nAd-free listening\nCreate and manage favourites\nHigh-quality streaming"
                    }
                    className="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-amber-500"
                  />

                  <p className="mt-1 text-xs text-gray-400">
                    Enter one feature per line.
                  </p>
                </div>

                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 p-4 hover:bg-gray-50">
                  <input
                    type="checkbox"
                    name="isActive"
                    checked={form.isActive}
                    onChange={handleChange}
                    className="h-4 w-4 accent-amber-700"
                  />

                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      Publish this plan
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      Active plans appear on the public Premium page.
                    </p>
                  </div>
                </label>

                <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    disabled={saving}
                    className="rounded-xl border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-700 px-6 py-3 text-sm font-semibold text-white hover:bg-amber-800 disabled:opacity-60"
                  >
                    {saving ? (
                      <>
                        <FiRefreshCw className="animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <FiSave />
                        {editingPlan ? "Update Plan" : "Create Plan"}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SummaryCard({ title, value, icon }) {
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

      <p className="text-3xl font-bold tracking-tight">
        {value}
      </p>
    </motion.div>
  );
}
