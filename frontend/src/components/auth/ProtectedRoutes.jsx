"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

import { useAuth } from "@/context/AuthContext";

const PROTECTED_ROUTES = [
  "/categories",
  "/category",
  "/payment",
  "/profile",
  "/notification",
  "/notifications",
  "/favorite",
  "/favorites",
];

const isProtectedRoute = (pathname) => {
  return PROTECTED_ROUTES.some(
    (route) =>
      pathname === route ||
      pathname.startsWith(`${route}/`)
  );
};

export default function ProtectedRoutes({ children }) {
  const { user, loading } = useAuth();

  const router = useRouter();
  const pathname = usePathname();

  const protectedRoute = isProtectedRoute(pathname);

  useEffect(() => {
    if (!protectedRoute || loading) return;

    if (!user) {
      const next = encodeURIComponent(pathname);

      router.replace(`/login?next=${next}`);
    }
  }, [user, loading, protectedRoute, pathname, router]);

  // Public pages remain accessible.
  if (!protectedRoute) {
    return children;
  }

  // Wait until authentication is checked.
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF7EF]">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#009B4D] border-t-transparent" />
      </div>
    );
  }

  // Prevent protected content from rendering for logged-out visitors.
  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF7EF]">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#009B4D] border-t-transparent" />

          <p className="mt-4 text-sm font-medium text-[#174B30]">
            Redirecting to login...
          </p>
        </div>
      </div>
    );
  }

  return children;
}