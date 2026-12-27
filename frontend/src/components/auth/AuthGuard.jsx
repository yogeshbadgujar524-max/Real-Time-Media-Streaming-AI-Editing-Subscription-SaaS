
"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";

import { useAuth } from "@/context/AuthContext";

export default function AuthGuard({
  children,
  adminOnly = false,
}) {
  const { user, loading } = useAuth();

  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace(
        `/login?next=${encodeURIComponent(pathname)}`
      );
      return;
    }

    if (adminOnly && user.role !== "admin") {
      router.replace("/");
    }
  }, [user, loading, adminOnly, router, pathname]);

  if (loading || !user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#009B4D] border-t-transparent" />
      </div>
    );
  }

  if (adminOnly && user.role !== "admin") {
    return null;
  }

  return children;
}
