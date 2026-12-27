
"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";

import api from "@/lib/axios";
import { loadRazorpayScript } from "@/lib/razorpay";
import { useAuth } from "@/context/AuthContext";

// Supports the ApiResponse formats used in this project.
const extractPlans = (response) => {
  const body = response?.data;

  const candidates = [
    body?.data?.plans,
    body?.data,
    body?.plans,
    body?.items,
    body?.message?.plans,
    body?.message,
  ];

  return candidates.find(Array.isArray) || [];
};

const extractObject = (response) => {
  const body = response?.data;

  const candidates = [
    body?.data?.data,
    body?.data,
    body?.message?.data,
    body?.message,
  ];

  return candidates.find(
    (value) =>
      value &&
      typeof value === "object" &&
      !Array.isArray(value)
  );
};

function PaymentContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const planId = searchParams.get("planId");

  const { user, loading: authLoading, refreshUser } = useAuth();

  const [plan, setPlan] = useState(null);
  const [loadingPlan, setLoadingPlan] = useState(true);

  const [paymentStatus, setPaymentStatus] = useState("idle");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Fetch selected active plan.
  useEffect(() => {
    const fetchPlan = async () => {
      if (!planId) {
        setError("No subscription plan was selected.");
        setLoadingPlan(false);
        return;
      }

      try {
        setLoadingPlan(true);
        setError("");

        const response = await api.get("/plans");

        const plans = extractPlans(response);

        const selectedPlan = plans.find(
          (item) =>
            String(item._id || item.id) === String(planId)
        );

        if (!selectedPlan || selectedPlan.isActive === false) {
          throw new Error("Selected plan is unavailable.");
        }

        setPlan(selectedPlan);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to load the selected plan."
        );
      } finally {
        setLoadingPlan(false);
      }
    };

    fetchPlan();
  }, [planId]);

  const handlePayment = async () => {
    if (!user) {
      router.push(
        `/login?redirect=${encodeURIComponent(
          `/payment?planId=${planId}`
        )}`
      );
      return;
    }

    if (!plan || paymentStatus === "creating" ||
        paymentStatus === "verifying") {
      return;
    }

    try {
      setError("");
      setPaymentStatus("creating");

      // Load Razorpay Checkout.
      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded || !window.Razorpay) {
        throw new Error(
          "Razorpay Checkout could not be loaded. Please try again."
        );
      }

      // Create order on our backend.
      const orderResponse = await api.post(
        "/payments/razorpay/create-order",
        { planId }
      );

      const order = extractObject(orderResponse);

      if (
        !order?.orderId ||
        !order?.keyId ||
        !order?.amount
      ) {
        throw new Error("Invalid Razorpay order response.");
      }

      // Open Razorpay Checkout.
      const options = {
        key: order.keyId,

        amount: order.amount,
        currency: order.currency || "INR",

        name: "RHYTHM & FRAMES",
        description: `${plan.name} Premium Subscription`,

        order_id: order.orderId,

        prefill: {
          name: user.name || user.fullName || "",
          email: user.email || "",
          contact: user.phone || "",
        },

        theme: {
          color: "#103c29",
        },

        handler: async (razorpayResponse) => {
          try {
            setPaymentStatus("verifying");
            setError("");

            // Verify payment on backend.
            await api.post(
              "/payments/razorpay/verify",
              {
                razorpay_order_id:
                  razorpayResponse.razorpay_order_id,

                razorpay_payment_id:
                  razorpayResponse.razorpay_payment_id,

                razorpay_signature:
                  razorpayResponse.razorpay_signature,
              }
            );

            // Refresh authenticated user information.
            if (refreshUser) {
              await refreshUser();
            }

            setSuccess(true);
            setPaymentStatus("success");
          } catch (err) {
            setPaymentStatus("failed");

            setError(
              err.response?.data?.message ||
                "Payment verification failed. Please contact support if money was deducted."
            );
          }
        },

        modal: {
          ondismiss: () => {
            setPaymentStatus((current) =>
              current === "creating" ? "idle" : current
            );
          },
        },
      };

      const checkout = new window.Razorpay(options);

      checkout.on("payment.failed", (response) => {
        setPaymentStatus("failed");

        setError(
          response.error?.description ||
            "Payment failed. Please try again."
        );
      });

      setPaymentStatus("idle");
      checkout.open();
    } catch (err) {
      setPaymentStatus("failed");

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to start payment. Please try again."
      );
    }
  };

  if (authLoading || loadingPlan) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#f8f8f4]">
        <p className="text-gray-600">Loading payment details...</p>
      </main>
    );
  }

  if (success) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#f8f8f4] px-4">
        <div className="w-full max-w-lg rounded-3xl bg-white p-8 text-center shadow-xl">
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-4xl text-green-700">
            ✓
          </div>

          <h1 className="text-3xl font-bold text-[#103c29]">
            Payment Successful!
          </h1>

          <p className="mt-3 text-gray-600">
            Your premium subscription has been activated.
            Enjoy your premium wedding music and photography.
          </p>

          <div className="mt-8 flex flex-col gap-3">
            <Link
              href="/songs"
              className="rounded-xl bg-[#103c29] px-6 py-3 font-semibold text-white transition hover:bg-[#18563b]"
            >
              Explore Premium Songs
            </Link>

            <Link
              href="/profile"
              className="rounded-xl border border-gray-200 px-6 py-3 font-semibold text-[#103c29] transition hover:bg-gray-50"
            >
              View My Subscription
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (error && !plan) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#f8f8f4] px-4">
        <div className="max-w-md rounded-2xl bg-white p-8 text-center shadow-lg">
          <h1 className="text-2xl font-bold text-red-600">
            Unable to load plan
          </h1>

          <p className="mt-3 text-gray-600">{error}</p>

          <Link
            href="/premium"
            className="mt-6 inline-block rounded-xl bg-[#103c29] px-6 py-3 text-white"
          >
            Back to Premium
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8f8f4] px-4 py-16">
      <div className="mx-auto max-w-3xl">
        <div className="mb-10 text-center">
          <p className="font-semibold uppercase tracking-[0.25em] text-amber-600">
            RHYTHM & FRAMES
          </p>

          <h1 className="mt-3 text-3xl font-bold text-[#103c29] md:text-4xl">
            Complete Your Subscription
          </h1>

          <p className="mt-3 text-gray-600">
            Unlock premium wedding music and photography.
          </p>
        </div>

        <div className="overflow-hidden rounded-3xl bg-white shadow-xl">
          <div className="bg-[#103c29] p-7 text-white">
            <p className="text-sm font-medium text-white/70">
              SELECTED SUBSCRIPTION
            </p>

            <h2 className="mt-2 text-3xl font-bold capitalize">
              {plan?.name} Plan
            </h2>

            <p className="mt-2 text-white/80">
              {plan?.description}
            </p>
          </div>

          <div className="p-7 md:p-10">
            <div className="flex items-center justify-between border-b border-gray-100 pb-6">
              <div>
                <p className="text-gray-500">Plan duration</p>

                <p className="mt-1 font-semibold text-gray-900">
                  {plan?.durationDays} days
                </p>
              </div>

              <div className="text-right">
                <p className="text-gray-500">Total amount</p>

                <p className="mt-1 text-3xl font-bold text-[#103c29]">
                  ₹{Number(plan?.price || 0).toLocaleString("en-IN")}
                </p>
              </div>
            </div>

            {Array.isArray(plan?.features) &&
              plan.features.length > 0 && (
                <div className="py-6">
                  <h3 className="mb-4 font-semibold text-gray-900">
                    Included benefits
                  </h3>

                  <ul className="space-y-3">
                    {plan.features.map((feature, index) => (
                      <li
                        key={index}
                        className="flex gap-3 text-gray-600"
                      >
                        <span className="font-bold text-green-600">
                          ✓
                        </span>

                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

            {error && (
              <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            {!user && (
              <p className="mb-4 text-sm text-amber-700">
                Please log in before making your payment.
              </p>
            )}

            <button
              type="button"
              onClick={handlePayment}
              disabled={
                paymentStatus === "creating" ||
                paymentStatus === "verifying"
              }
              className="w-full rounded-xl bg-[#103c29] px-6 py-4 font-bold text-white transition hover:bg-[#18563b] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {paymentStatus === "creating"
                ? "Creating secure order..."
                : paymentStatus === "verifying"
                  ? "Verifying payment..."
                  : !user
                    ? "Login to Continue"
                    : "Pay Securely with Razorpay"}
            </button>

            <p className="mt-4 text-center text-xs text-gray-500">
              Secure payment powered by Razorpay.
              Test Mode is currently enabled.
            </p>

            <Link
              href="/premium"
              className="mt-6 block text-center text-sm font-medium text-[#103c29] hover:underline"
            >
              ← Back to Premium Plans
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function PaymentPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center">
          Loading payment page...
        </main>
      }
    >
      <PaymentContent />
    </Suspense>
  );
}
