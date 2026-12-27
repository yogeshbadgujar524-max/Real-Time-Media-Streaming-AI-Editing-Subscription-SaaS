
"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  FiArrowRight,
  FiCheckCircle,
  FiMail,
  FiMessageCircle,
  FiMusic,
  FiSend,
  FiHeart,
  FiAlertCircle,
} from "react-icons/fi";
import api from "@/lib/axios";

const CONTACT_ENDPOINT =
  process.env.NEXT_PUBLIC_CONTACT_ENDPOINT || "/contact";

const initialForm = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

const fadeUp = {
  hidden: { opacity: 0, y: 35 },
  visible: { opacity: 1, y: 0 },
};

export default function ContactPage() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");
  const [feedback, setFeedback] = useState("");

  const updateField = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));

    if (status !== "idle") {
      setStatus("idle");
      setFeedback("");
    }
  };

  const validateForm = () => {
    const nextErrors = {};

    if (!form.name.trim()) {
      nextErrors.name = "Please enter your name.";
    }

    if (!form.email.trim()) {
      nextErrors.email = "Please enter your email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (!form.subject) {
      nextErrors.subject = "Please select a subject.";
    }

    if (!form.message.trim()) {
      nextErrors.message = "Please write your message.";
    } else if (form.message.trim().length < 10) {
      nextErrors.message = "Your message must contain at least 10 characters.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFeedback("");

    if (!validateForm()) return;

    try {
      setStatus("loading");

      await api.post(CONTACT_ENDPOINT, {
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject,
        message: form.message.trim(),
      });

      setStatus("success");
      setFeedback(
        "Thank you for reaching out! Your message has been submitted."
      );
      setForm(initialForm);
      setErrors({});
    } catch (error) {
      setStatus("error");

      const message =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        "We couldn't send your message. Please try again in a moment.";

      setFeedback(message);
    }
  };

  return (
    <main className="min-h-screen overflow-hidden bg-[#faf9f6] text-[#203b32]">
      {/* HERO */}
      <section className="relative flex min-h-[440px] items-center overflow-hidden bg-[#173b30] px-5 py-24 sm:min-h-[500px]">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-35"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=2000&q=85')",
          }}
        />

        <div className="absolute inset-0 bg-gradient-to-r from-[#102b23]/95 via-[#173b30]/75 to-[#173b30]/40" />

        <motion.div
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: {
              transition: { staggerChildren: 0.16 },
            },
          }}
          className="relative mx-auto w-full max-w-7xl"
        >
          <motion.p
            variants={fadeUp}
            className="mb-5 text-xs font-semibold uppercase tracking-[0.35em] text-[#d7bd83]"
          >
            We would love to hear from you
          </motion.p>

          <motion.h1
            variants={fadeUp}
            className="max-w-3xl font-serif text-5xl leading-tight text-white sm:text-6xl lg:text-7xl"
          >
            Let's Create
            <span className="block italic text-[#d7bd83]">
              Something Beautiful.
            </span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="mt-7 max-w-xl text-base leading-8 text-white/75 sm:text-lg"
          >
            Have a question, an idea, or a special celebration coming up?
            Tell us about it. We are here to help make your moments memorable.
          </motion.p>
        </motion.div>
      </section>

      {/* CONTACT CONTENT */}
      <section className="px-5 py-20 sm:py-28">
        <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          {/* LEFT CONTENT */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={fadeUp}
            transition={{ duration: 0.7 }}
          >
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.3em] text-[#aa8b53]">
              Get in touch
            </p>

            <h2 className="font-serif text-4xl leading-tight sm:text-5xl">
              Every great story starts with a conversation.
            </h2>

            <p className="mt-6 leading-8 text-[#66746d]">
              Whether you are looking for the perfect wedding soundtrack,
              exploring our photography experience, or need help with your
              account, send us a message.
            </p>

            <div className="mt-10 space-y-7">
              <div className="flex items-start gap-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#eae9df] text-[#a48650]">
                  <FiMail size={21} />
                </div>
                <div>
                  <h3 className="font-semibold">Send us a message</h3>
                  <p className="mt-1 text-sm leading-6 text-[#748078]">
                    Use the contact form and our team can get back to you.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#eae9df] text-[#a48650]">
                  <FiMusic size={21} />
                </div>
                <div>
                  <h3 className="font-semibold">Music and categories</h3>
                  <p className="mt-1 text-sm leading-6 text-[#748078]">
                    Explore songs and collections for every wedding moment.
                  </p>
                  <Link
                    href="/categories"
                    className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-[#a48650] hover:text-[#203b32]"
                  >
                    Explore categories <FiArrowRight />
                  </Link>
                </div>
              </div>

              <div className="flex items-start gap-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#eae9df] text-[#a48650]">
                  <FiHeart size={21} />
                </div>
                <div>
                  <h3 className="font-semibold">Your special moments</h3>
                  <p className="mt-1 text-sm leading-6 text-[#748078]">
                    Discover the story and experience behind Rhythm & Frames.
                  </p>
                  <Link
                    href="/about"
                    className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-[#a48650] hover:text-[#203b32]"
                  >
                    About us <FiArrowRight />
                  </Link>
                </div>
              </div>
            </div>

            <div className="mt-12 rounded-2xl border border-[#e8e5dc] bg-white p-6">
              <div className="flex items-center gap-3">
                <FiMessageCircle className="text-[#aa8b53]" size={22} />
                <h3 className="font-serif text-xl">
                  We value your feedback
                </h3>
              </div>
              <p className="mt-3 text-sm leading-7 text-[#748078]">
                Your ideas and suggestions help us create a better experience
                for every couple and every celebration.
              </p>
            </div>
          </motion.div>

          {/* FORM */}
          <motion.div
            initial={{ opacity: 0, y: 35 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.7 }}
            className="rounded-3xl border border-[#e9e5dc] bg-white p-6 shadow-[0_20px_70px_rgba(32,59,50,0.07)] sm:p-10"
          >
            <div className="mb-8">
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#aa8b53]">
                Contact form
              </p>
              <h2 className="mt-3 font-serif text-3xl sm:text-4xl">
                Send us a message
              </h2>
              <p className="mt-3 text-sm leading-6 text-[#7b857e]">
                Fill in the details below and let us know how we can help.
              </p>
            </div>

            {feedback && (
              <div
                role="status"
                aria-live="polite"
                className={`mb-6 flex items-start gap-3 rounded-xl p-4 text-sm leading-6 ${
                  status === "success"
                    ? "bg-green-50 text-green-800"
                    : "bg-red-50 text-red-700"
                }`}
              >
                {status === "success" ? (
                  <FiCheckCircle className="mt-1 shrink-0" />
                ) : (
                  <FiAlertCircle className="mt-1 shrink-0" />
                )}
                <span>{feedback}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-semibold"
                >
                  Your name *
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={form.name}
                  onChange={updateField}
                  placeholder="Enter your full name"
                  aria-invalid={Boolean(errors.name)}
                  className="w-full rounded-xl border border-[#e4e5df] bg-[#fafaf8] px-4 py-3.5 text-sm outline-none transition placeholder:text-[#a5aaa4] focus:border-[#aa8b53] focus:ring-2 focus:ring-[#aa8b53]/15"
                />
                {errors.name && (
                  <p className="mt-2 text-xs text-red-600">{errors.name}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold"
                >
                  Email address *
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={updateField}
                  placeholder="you@example.com"
                  aria-invalid={Boolean(errors.email)}
                  className="w-full rounded-xl border border-[#e4e5df] bg-[#fafaf8] px-4 py-3.5 text-sm outline-none transition placeholder:text-[#a5aaa4] focus:border-[#aa8b53] focus:ring-2 focus:ring-[#aa8b53]/15"
                />
                {errors.email && (
                  <p className="mt-2 text-xs text-red-600">{errors.email}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="subject"
                  className="mb-2 block text-sm font-semibold"
                >
                  What would you like to discuss? *
                </label>
                <select
                  id="subject"
                  name="subject"
                  value={form.subject}
                  onChange={updateField}
                  aria-invalid={Boolean(errors.subject)}
                  className="w-full rounded-xl border border-[#e4e5df] bg-[#fafaf8] px-4 py-3.5 text-sm outline-none transition focus:border-[#aa8b53] focus:ring-2 focus:ring-[#aa8b53]/15"
                >
                  <option value="">Select a subject</option>
                  <option value="General enquiry">General enquiry</option>
                  <option value="Music and songs">Music and songs</option>
                  <option value="Photography">Photography</option>
                  <option value="Premium subscription">
                    Premium subscription
                  </option>
                  <option value="Account support">Account support</option>
                  <option value="Feedback">Feedback and suggestions</option>
                  <option value="Other">Other</option>
                </select>
                {errors.subject && (
                  <p className="mt-2 text-xs text-red-600">
                    {errors.subject}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="message"
                  className="mb-2 block text-sm font-semibold"
                >
                  Your message *
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={6}
                  value={form.message}
                  onChange={updateField}
                  placeholder="Tell us a little about what you need..."
                  aria-invalid={Boolean(errors.message)}
                  className="w-full resize-y rounded-xl border border-[#e4e5df] bg-[#fafaf8] px-4 py-3.5 text-sm outline-none transition placeholder:text-[#a5aaa4] focus:border-[#aa8b53] focus:ring-2 focus:ring-[#aa8b53]/15"
                />
                <div className="mt-2 flex items-center justify-between">
                  {errors.message ? (
                    <p className="text-xs text-red-600">{errors.message}</p>
                  ) : (
                    <span className="text-xs text-[#9aa19b]">
                      Minimum 10 characters
                    </span>
                  )}
                  <span className="text-xs text-[#9aa19b]">
                    {form.message.length}/2000
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={status === "loading"}
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#203b32] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#315747] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {status === "loading" ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Sending message...
                  </>
                ) : (
                  <>
                    Send Message <FiSend />
                  </>
                )}
              </button>

              <p className="text-center text-xs leading-6 text-[#9aa19b]">
                By submitting this form, you agree to be contacted about your
                enquiry.
              </p>
            </form>
          </motion.div>
        </div>
      </section>

      {/* BOTTOM CTA */}
      <section className="relative overflow-hidden bg-[#173b30] px-5 py-20 text-center">
        <div className="absolute -left-24 -top-24 h-64 w-64 rounded-full border border-white/10" />
        <div className="absolute -bottom-32 -right-20 h-80 w-80 rounded-full border border-white/10" />

        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="relative mx-auto max-w-2xl"
        >
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#d7bd83]">
            Your story, our inspiration
          </p>

          <h2 className="mt-5 font-serif text-4xl text-white sm:text-5xl">
            Make every moment feel unforgettable.
          </h2>

          <p className="mx-auto mt-5 max-w-xl leading-7 text-white/65">
            Explore beautiful wedding music and discover inspiration for
            your next celebration.
          </p>

          <Link
            href="/categories"
            className="mt-9 inline-flex items-center gap-3 rounded-full bg-[#d7bd83] px-8 py-4 text-sm font-semibold text-[#203b32] transition hover:bg-white"
          >
            Explore Collections <FiArrowRight />
          </Link>
        </motion.div>
      </section>
    </main>
  );
}
