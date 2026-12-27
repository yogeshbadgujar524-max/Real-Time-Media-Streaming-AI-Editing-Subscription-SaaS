"use client";

import { FiMenu, FiBell } from "react-icons/fi";
import Link from "next/link";

export default function AdminHeader({ onMenuClick }) {
  return (
    <header className="flex h-20 items-center justify-between border-b border-[#E8E0D2] bg-[#FAF5E9] px-4 md:px-8">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 text-[#174B30] hover:bg-[#E8F1E8] lg:hidden"
          aria-label="Open sidebar"
        >
          <FiMenu size={23} />
        </button>

        <div>
          <h1 className="font-bold text-[#174B30]">
            Admin Dashboard
          </h1>
          <p className="text-xs text-gray-500">
            Manage your platform
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <Link
          href="/notifications"
          aria-label="Notifications"
          className="rounded-full p-2 text-[#009B4D] hover:bg-[#E8F1E8]"
        >
          <FiBell size={21} />
        </Link>

        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#009B4D] font-bold text-white">
          A
        </div>
      </div>
    </header>
  );
}