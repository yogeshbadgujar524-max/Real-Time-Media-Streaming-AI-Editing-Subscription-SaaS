
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  FiCheck,
  FiMusic,
  FiCamera,
  FiHeart,
  FiHeadphones,
  FiArrowRight,
  FiShield,
  FiStar,
  FiRefreshCw,
  FiAlertCircle,
} from "react-icons/fi";
import api from "@/lib/axios";
import { FaAlipay } from "react-icons/fa";

const benefits = [
  {
    icon: FiMusic,
    title: "Unlimited Premium Music",
    description:
      "Enjoy exclusive wedding songs and carefully curated music collections.",
  },
  {
    icon: FiCamera,
    title: "Premium Photography",
    description:
      "Explore beautiful wedding photography and exclusive visual inspiration.",
  },
  {
    icon: FiHeadphones,
    title: "Ad-free Listening",
    description:
      "Enjoy your favourite wedding music without interruptions.",
  },
  {
    icon: FiHeart,
    title: "Save Your Favourites",
    description:
      "Keep your favourite songs and revisit your special collections.",
  },
];

const reveal = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 },
};

function getPlanPrice(plan) {
  return plan?.price ?? plan?.amount ?? plan?.pricing?.amount ?? null;
}

function getPlanCurrency(plan) {
  return plan?.currency ?? plan?.pricing?.currency ?? "INR";
}

function getPlanDuration(plan) {
  return (
    plan?.billingCycle ??
    plan?.interval ??
    plan?.duration ??
    plan?.type ??
    plan?.name ??
    ""
  )
    .toString()
    .toLowerCase();
}

function getPlanFeatures(plan) {
  return Array.isArray(plan?.features) ? plan.features : [];
}

function formatPrice(amount, currency) {
  if (amount === null || amount === undefined || amount === "") {
    return "Contact us";
  }

  const numericAmount = Number(amount);

  if (!Number.isFinite(numericAmount)) {
    return String(amount);
  }

  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(numericAmount);
  } catch {
    return `${currency} ${numericAmount}`;
  }
}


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

  for (const candidate of candidates) {
    if (Array.isArray(candidate)) {
      return candidate.filter(
        (plan) => plan && plan.isActive !== false && plan.active !== false
      );
    }
  }

  return [];
};


export default function PremiumPage() {
  const router = useRouter();

  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedPlan, setSelectedPlan] = useState(null);

  useEffect(() => {
    let active = true;

    const loadPlans = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/plans");
        const result = extractPlans(response);

        if (!active) return;

        const availablePlans = result.filter(
          (plan) => plan.isActive !== false && plan.active !== false
        );

        setPlans(availablePlans);
      } catch (err) {
        if (!active) return;

        setError(
          err?.response?.data?.message ||
          "We couldn't load subscription plans. Please try again."
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    loadPlans();

    return () => {
      active = false;
    };
  }, []);

  const monthlyPlan = useMemo(
    () =>
      plans.find((plan) => {
        const duration = getPlanDuration(plan);
        return (
          duration.includes("month") ||
          duration.includes("monthly")
        );
      }),
    [plans]
  );

  const yearlyPlan = useMemo(
    () =>
      plans.find((plan) => {
        const duration = getPlanDuration(plan);
        return (
          duration.includes("year") ||
          duration.includes("annual") ||
          duration.includes("yearly")
        );
      }),
    [plans]
  );

  const otherPlans = useMemo(
    () =>
      plans.filter(
        (plan) =>
          plan !== monthlyPlan &&
          plan !== yearlyPlan
      ),
    [plans, monthlyPlan, yearlyPlan]
  );

  const handleSubscribe = (plan) => {
    if (!plan?._id && !plan?.id) {
      setError("This subscription plan does not have a valid ID.");
      return;
    }

    const planId = plan._id ?? plan.id;

    setSelectedPlan(planId);

    // The payment page must create and verify the order on the backend.
    router.push(`/payment?planId=${encodeURIComponent(planId)}`);
  };

  const renderPlanCard = (plan, featured = false) => {
    const planId = plan._id ?? plan.id;
    const features = getPlanFeatures(plan);
    const price = getPlanPrice(plan);
    const currency = getPlanCurrency(plan);

    const planName =
      plan.name ??
      plan.title ??
      plan.displayName ??
      "Premium Plan";

    const description =
      plan.description ??
      plan.shortDescription ??
      "Enjoy the complete Rhythm & Frames premium experience.";

    return (
      <motion.article
        key={planId}
        variants={reveal}
        whileHover={{ y: -7 }}
        transition={{ duration: 0.25 }}
        className={`relative flex h-full flex-col overflow-hidden rounded-3xl border p-7 sm:p-9 ${featured
            ? "border-[#b99b63] bg-[#203b32] text-white shadow-[0_25px_70px_rgba(32,59,50,0.18)]"
            : "border-[#e8e4da] bg-white text-[#203b32] shadow-[0_15px_50px_rgba(32,59,50,0.06)]"
          }`}
      >
        {featured && (
          <div className="absolute right-0 top-0 rounded-bl-2xl bg-[#d7bd83] px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#203b32]">
            <FiStar className="mr-1 inline" />
            Popular choice
          </div>
        )}

        <div className="mb-7">
          <div
            className={`mb-5 flex h-12 w-12 items-center justify-center rounded-2xl ${featured
                ? "bg-white/10 text-[#d7bd83]"
                : "bg-[#f1eee5] text-[#a48650]"
              }`}
          >
            <FaAlipay size={23} />
          </div>

          <h3 className="font-serif text-3xl">{planName}</h3>

          <p
            className={`mt-3 text-sm leading-7 ${featured ? "text-white/65" : "text-[#77827a]"
              }`}
          >
            {description}
          </p>
        </div>

        <div className="mb-8">
          <div className="flex flex-wrap items-end gap-2">
            <span className="font-serif text-5xl">
              {formatPrice(price, currency)}
            </span>
          </div>

          <p
            className={`mt-2 text-xs ${featured ? "text-white/55" : "text-[#8c958e]"
              }`}
          >
            {plan.durationDays
              ? `Valid for ${plan.durationDays} days`
              : "Subscription"}
          </p>
        </div>

        <div
          className={`mb-7 h-px ${featured ? "bg-white/15" : "bg-[#e9e6de]"
            }`}
        />

        <div className="flex-1">
          <p
            className={`mb-5 text-xs font-bold uppercase tracking-[0.2em] ${featured ? "text-[#d7bd83]" : "text-[#a48650]"
              }`}
          >
            What's included
          </p>

          <ul className="space-y-4">
            {features.length > 0 ? (
              features.map((feature, index) => {
                const featureText =
                  typeof feature === "string"
                    ? feature
                    : feature?.name ??
                    feature?.title ??
                    feature?.description;

                return (
                  <li
                    key={`${planId}-feature-${index}`}
                    className="flex items-start gap-3 text-sm leading-6"
                  >
                    <FiCheck
                      className={`mt-1 shrink-0 ${featured ? "text-[#d7bd83]" : "text-[#a48650]"
                        }`}
                    />
                    <span
                      className={
                        featured ? "text-white/80" : "text-[#66746d]"
                      }
                    >
                      {featureText ?? "Premium benefit"}
                    </span>
                  </li>
                );
              })
            ) : (
              <li className="text-sm text-[#8c958e]">
                Premium benefits are included with this plan.
              </li>
            )}
          </ul>
        </div>

        <button
          type="button"
          onClick={() => handleSubscribe(plan)}
          disabled={selectedPlan === planId}
          className={`mt-10 flex w-full items-center justify-center gap-3 rounded-xl px-6 py-4 text-sm font-semibold transition disabled:opacity-60 ${featured
              ? "bg-[#d7bd83] text-[#203b32] hover:bg-white"
              : "bg-[#203b32] text-white hover:bg-[#315747]"
            }`}
        >
          Continue to Payment
          <FiArrowRight />
        </button>

        <p
          className={`mt-4 text-center text-xs ${featured ? "text-white/45" : "text-[#9aa19b]"
            }`}
        >
          Secure checkout · Subscription terms apply
        </p>
      </motion.article>
    );
  };

  return (
    <main className="min-h-screen overflow-hidden bg-[#faf9f6] text-[#203b32]">

      {/* BENEFITS */}
      <section className="px-5 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={reveal}
            className="mx-auto mb-14 max-w-2xl text-center"
          >
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#a48650]">
              More than a subscription
            </p>

            <h2 className="mt-4 font-serif text-4xl sm:text-5xl">
              A little more magic in every moment.
            </h2>

            <p className="mt-5 leading-7 text-[#77827a]">
              Experience the music, memories, and inspiration that make
              every celebration unforgettable.
            </p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            variants={{
              hidden: {},
              visible: {
                transition: { staggerChildren: 0.12 },
              },
            }}
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
          >
            {benefits.map((benefit) => {
              const Icon = benefit.icon;

              return (
                <motion.div
                  key={benefit.title}
                  variants={reveal}
                  whileHover={{ y: -6 }}
                  className="rounded-2xl border border-[#e9e5dc] bg-white p-7 shadow-[0_12px_40px_rgba(32,59,50,0.04)]"
                >
                  <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f1eee5] text-[#a48650]">
                    <Icon size={23} />
                  </div>

                  <h3 className="font-serif text-xl">
                    {benefit.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-[#77827a]">
                    {benefit.description}
                  </p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* PLANS */}
      <section
        id="subscription-plans"
        className="scroll-mt-20 bg-[#f2f0e9] px-5 py-20 sm:py-28"
      >
        <div className="mx-auto max-w-7xl">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={reveal}
            className="mx-auto mb-14 max-w-2xl text-center"
          >
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#a48650]">
              Choose your experience
            </p>

            <h2 className="mt-4 font-serif text-4xl sm:text-5xl">
              Find the plan that feels right.
            </h2>

            <p className="mt-5 leading-7 text-[#77827a]">
              Choose a subscription and unlock the complete premium
              experience.
            </p>
          </motion.div>

          {loading && (
            <div className="grid gap-8 md:grid-cols-2">
              {[1, 2].map((item) => (
                <div
                  key={item}
                  className="h-[560px] animate-pulse rounded-3xl border border-[#e5e1d7] bg-white p-8"
                >
                  <div className="h-12 w-12 rounded-xl bg-[#eeece5]" />
                  <div className="mt-8 h-8 w-1/2 rounded bg-[#eeece5]" />
                  <div className="mt-5 h-16 w-2/3 rounded bg-[#eeece5]" />
                  <div className="mt-10 h-px bg-[#eeece5]" />
                  <div className="mt-8 space-y-5">
                    <div className="h-4 rounded bg-[#eeece5]" />
                    <div className="h-4 rounded bg-[#eeece5]" />
                    <div className="h-4 rounded bg-[#eeece5]" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {!loading && error && (
            <div className="mx-auto max-w-xl rounded-2xl border border-red-200 bg-white p-8 text-center">
              <FiAlertCircle className="mx-auto text-red-500" size={28} />
              <p className="mt-4 text-sm leading-7 text-red-700">{error}</p>

              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#203b32] px-6 py-3 text-sm font-semibold text-white"
              >
                <FiRefreshCw /> Try again
              </button>
            </div>
          )}

          {!loading && !error && plans.length === 0 && (
            <div className="mx-auto max-w-xl rounded-2xl border border-[#e5e1d7] bg-white p-10 text-center">
              <FaAlipay className="mx-auto text-[#a48650]" size={32} />
              <h3 className="mt-5 font-serif text-2xl">
                Plans are coming soon
              </h3>
              <p className="mt-3 text-sm leading-7 text-[#77827a]">
                Our subscription plans are not currently available.
                Please check back soon.
              </p>
            </div>
          )}

          {!loading && !error && plans.length > 0 && (
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.1 }}
              variants={{
                hidden: {},
                visible: {
                  transition: { staggerChildren: 0.15 },
                },
              }}
              className="grid items-stretch gap-8 md:grid-cols-2"
            >
              {monthlyPlan &&
                renderPlanCard(monthlyPlan, false)}

              {yearlyPlan &&
                renderPlanCard(yearlyPlan, true)}

              {!monthlyPlan &&
                !yearlyPlan &&
                plans.map((plan, index) =>
                  renderPlanCard(plan, index === 0)
                )}
            </motion.div>
          )}

          {!loading && !error && otherPlans.length > 0 && (
            <div className="mt-10">
              <h3 className="mb-6 text-center font-serif text-2xl">
                More subscription options
              </h3>

              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={{
                  hidden: {},
                  visible: {
                    transition: { staggerChildren: 0.12 },
                  },
                }}
                className="grid gap-8 md:grid-cols-2"
              >
                {otherPlans.map((plan) =>
                  renderPlanCard(plan)
                )}
              </motion.div>
            </div>
          )}
        </div>
      </section>

      {/* TRUST */}
      <section className="px-5 py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="relative overflow-hidden rounded-3xl"
          >
            <img
              src="https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=85"
              alt="Beautiful wedding celebration"
              className="h-[420px] w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#102b23]/65 to-transparent" />
            <div className="absolute bottom-8 left-8 right-8 text-white">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#e3c98f]">
                Rhythm & Frames
              </p>
              <h3 className="mt-3 font-serif text-3xl">
                Your memories deserve something special.
              </h3>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#a48650]">
              Simple and secure
            </p>

            <h2 className="mt-4 font-serif text-4xl leading-tight sm:text-5xl">
              Your premium journey starts here.
            </h2>

            <div className="mt-9 space-y-6">
              <div className="flex items-start gap-4">
                <FiShield className="mt-1 shrink-0 text-[#a48650]" size={23} />
                <div>
                  <h3 className="font-semibold">Secure payment process</h3>
                  <p className="mt-2 text-sm leading-7 text-[#77827a]">
                    Subscription orders are created and verified through
                    the backend.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <FiCheck className="mt-1 shrink-0 text-[#a48650]" size={23} />
                <div>
                  <h3 className="font-semibold">Premium access</h3>
                  <p className="mt-2 text-sm leading-7 text-[#77827a]">
                    Your premium access should be activated only after
                    successful payment verification.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <FiRefreshCw className="mt-1 shrink-0 text-[#a48650]" size={23} />
                <div>
                  <h3 className="font-semibold">Subscription management</h3>
                  <p className="mt-2 text-sm leading-7 text-[#77827a]">
                    Review your plan and subscription status through
                    your account.
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => router.push("/songs")}
              className="mt-9 inline-flex items-center gap-3 rounded-full bg-[#203b32] px-7 py-4 text-sm font-semibold text-white transition hover:bg-[#315747]"
            >
              Explore Music <FiArrowRight />
            </button>
          </motion.div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="bg-[#173b30] px-5 py-20 text-center">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="mx-auto max-w-3xl"
        >
          <FaAlipay className="mx-auto text-[#d7bd83]" size={35} />

          <h2 className="mt-6 font-serif text-4xl text-white sm:text-5xl">
            Make your celebrations unforgettable.
          </h2>

          <p className="mt-5 leading-7 text-white/65">
            Discover music and memories made for the moments that matter.
          </p>

          <a
            href="#subscription-plans"
            className="mt-9 inline-flex items-center gap-3 rounded-full bg-[#d7bd83] px-8 py-4 text-sm font-bold text-[#203b32] transition hover:bg-white"
          >
            Choose Your Plan <FiArrowRight />
          </a>
        </motion.div>
      </section>
    </main>
  );
}
