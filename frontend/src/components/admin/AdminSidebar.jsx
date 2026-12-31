
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FiLogOut, FiLoader } from "react-icons/fi";
import { useAuth } from "@/context/AuthContext";

import {
  FiGrid,
  FiUsers,
  FiMusic,
  FiImage,
  FiVideo,
  FiCreditCard,
  FiDollarSign,
  FiSettings,
  FiHome,
  FiX,
  FiLayers,
  FiChevronRight,
  FiStar,
} from "react-icons/fi";

const navigation = [
  {
    title: "OVERVIEW",
    items: [
      { label: "Dashboard", href: "/admin", icon: FiGrid },
    ],
  },
  {
    title: "MANAGEMENT",
    items: [
      { label: "Users", href: "/admin/users", icon: FiUsers },
      { label: "Add Categories", href: "/admin/categories", icon: FiLayers },
      { label: "Add Category Content", href: "/admin/content", icon: FiVideo },
      { label: "Add Songs", href: "/admin/songs", icon: FiMusic },
      { label: "Add Gallery", href: "/admin/gallery", icon: FiImage },
      { label: "Add Plans", href: "/admin/plans", icon: FiStar, }
    ],
  },
  {
    title: "BUSINESS",
    items: [
      { label: "Subscriptions", href: "/admin/subscriptions", icon: FiCreditCard },
      { label: "Payments", href: "/admin/payments", icon: FiDollarSign },
    ],
  },
  // {
  //   title: "SYSTEM",
  //   items: [
  //     { label: "Settings", href: "/admin/settings", icon: FiSettings },
  //   ],
  // },
];

export default function AdminSidebar({ open, onClose }) {
  const pathname = usePathname();

  const router = useRouter();
  const { logout } = useAuth();

  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await logout();

      onClose?.();

      router.replace("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <button
          type="button"
          aria-label="Close admin menu"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      {/* Sidebar */}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-screen w-[270px] shrink-0 flex-col
    border-r border-[#214a36] bg-[#103c29] text-white
    transition-transform duration-300
    ${open ? "translate-x-0" : "-translate-x-full"}
    lg:sticky lg:top-0 lg:h-screen lg:translate-x-0`}
      >

        {/* Logo */}
        <div className="flex h-[82px] shrink-0 items-center justify-between border-b border-white/10 px-6">
          <Link
            href="/admin"
            onClick={onClose}
            className="flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFCC00] text-lg font-black text-[#103c29]">
              R
            </div>

            <div>
              <p className="font-bold tracking-wide">
                RHYTHM & FRAMES
              </p>

              <p className="mt-0.5 text-[10px] uppercase tracking-[0.22em] text-[#d9c778]">
                Administration
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-2 text-white/70 hover:bg-white/10 lg:hidden"
          >
            <FiX size={20} />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-4 py-7 [scrollbar-width:none]">
          {navigation.map((group) => (
            <div key={group.title} className="mb-8">
              <p className="mb-3 px-3 text-[10px] font-bold tracking-[0.2em] text-[#a7bbaa]">
                {group.title}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const active =
                    item.href === "/admin"
                      ? pathname === "/admin"
                      : pathname === item.href ||
                      pathname.startsWith(`${item.href}/`);

                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onClose}
                      className={`group flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${active
                        ? "bg-[#FFCC00] font-bold text-[#173b29] shadow-lg shadow-black/10"
                        : "text-white/75 hover:bg-white/10 hover:text-white"
                        }`}
                    >
                      <Icon size={18} />

                      <span>{item.label}</span>

                      {active && (
                        <FiChevronRight
                          className="ml-auto"
                          size={16}
                        />
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="shrink-0 border-t border-white/10 p-4">
          <div className="rounded-2xl bg-white/[0.07] p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FFCC00] text-[#103c29]">
                <FiGrid size={19} />
              </div>

              <div>
                <p className="text-sm font-semibold">
                  Admin Workspace
                </p>

                <p className="mt-1 text-xs text-white/50">
                  Rhythm & Frames
                </p>
              </div>
            </div>
          </div>

          <Link
            href="/"
            onClick={onClose}
            className="mt-3 flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-white/70 transition hover:bg-white/10 hover:text-white"
          >
            <FiHome size={18} />
            Visit Website
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-red-200 transition hover:bg-red-500/15 hover:text-red-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loggingOut ? (
              <FiLoader className="animate-spin" size={18} />
            ) : (
              <FiLogOut size={18} />
            )}

            {loggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      </aside>
    </>
  );
}
