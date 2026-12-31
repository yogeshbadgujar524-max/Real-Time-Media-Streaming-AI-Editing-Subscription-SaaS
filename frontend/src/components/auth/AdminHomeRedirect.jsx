"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

import { useAuth } from "@/context/AuthContext";

export default function AdminHomeRedirect() {
  const { user, loading } = useAuth();

  const router = useRouter();
  const pathname = usePathname();

  const isAdminHome =
    !loading &&
    pathname === "/" &&
    user?.role === "admin";

  useEffect(() => {
    if (isAdminHome) {
      router.replace("/admin");
    }
  }, [isAdminHome, router]);

  if (isAdminHome) {
    return (
      <div className="fixed inset-0 z-[200] flex items-center justify-center bg-[#FAF7EF]">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-[#009B4D] border-t-transparent" />
          <p className="mt-4 text-sm font-semibold text-[#174B30]">
            Opening Admin Dashboard...
          </p>
        </div>
      </div>
    );
  }

  return null;
}