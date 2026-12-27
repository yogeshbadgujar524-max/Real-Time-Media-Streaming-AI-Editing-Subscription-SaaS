
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { FiMusic } from "react-icons/fi";

import { useAuth } from "@/context/AuthContext";

export default function RegisterPage() {
  const router = useRouter();

  const { register, user, loading } = useAuth();

  const [form, setForm] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading && user) {
      router.replace(
        user.role === "admin" ? "/admin" : "/"
      );
    }
  }, [user, loading, router]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    setSubmitting(true);

    try {
      const registeredUser = await register(form);

      router.replace(
        registeredUser.role === "admin" ? "/admin" : "/"
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Registration failed. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || user) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#009B4D] border-t-transparent" />
      </div>
    );
  }

  const fields = [
    {
      name: "name",
      label: "Full Name",
      type: "text",
      placeholder: "Enter your full name",
      autoComplete: "name",
    },
    {
      name: "username",
      label: "Username",
      type: "text",
      placeholder: "Choose a username",
      autoComplete: "username",
    },
    {
      name: "email",
      label: "Email Address",
      type: "email",
      placeholder: "Enter your email",
      autoComplete: "email",
    },
    {
      name: "password",
      label: "Password",
      type: "password",
      placeholder: "Minimum 8 characters",
      autoComplete: "new-password",
    },
    {
      name: "confirmPassword",
      label: "Confirm Password",
      type: "password",
      placeholder: "Confirm your password",
      autoComplete: "new-password",
    },
  ];

  return (
    <section className="flex min-h-[85vh] items-center justify-center bg-[#FAF5E9] px-4 py-12">

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-lg rounded-3xl border border-[#E8E0D2] bg-white p-7 shadow-xl md:p-10"
      >

        <div className="mb-8 text-center">

          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#009B4D] text-white">
            <FiMusic size={30} />
          </div>

          <h1 className="mt-5 text-3xl font-extrabold text-[#174B30]">
            Create Your Account
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Join Rhythm & Frames and celebrate every moment.
          </p>

        </div>

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">

          {fields.map((field) => (
            <div key={field.name}>

              <label
                htmlFor={field.name}
                className="mb-2 block text-sm font-semibold text-[#174B30]"
              >
                {field.label}
              </label>

              <input
                id={field.name}
                name={field.name}
                type={field.type}
                required
                minLength={
                  field.name === "name" ? 2 :
                  field.name === "username" ? 3 :
                  field.name === "password" ? 8 :
                  undefined
                }
                maxLength={
                  field.name === "password" ||
                  field.name === "confirmPassword" ? 72 :
                  undefined
                }
                autoComplete={field.autoComplete}
                value={form[field.name]}
                onChange={handleChange}
                placeholder={field.placeholder}
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-[#009B4D] focus:ring-2 focus:ring-[#009B4D]/10"
              />

            </div>
          ))}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-[#009B4D] py-3.5 font-bold text-white transition hover:bg-[#007C3D] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Creating Account..." : "Create Account"}
          </button>

        </form>

        <p className="mt-7 text-center text-sm text-gray-600">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-bold text-[#009B4D] hover:underline"
          >
            Login
          </Link>
        </p>

      </motion.div>
    </section>
  );
}
