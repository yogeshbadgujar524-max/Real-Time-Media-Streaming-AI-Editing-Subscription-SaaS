
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiMenu,
  FiX,
  FiUser,
  FiMusic,
  FiLogOut,
  FiHeart,
  FiChevronDown,
  FiHome,
  FiGrid,
  FiInfo,
  FiMail,
  FiLoader,
  FiBell,
} from "react-icons/fi";

import NotificationBell from "@/components/notifications/NotificationBell";
import { useAuth } from "@/context/AuthContext";
import { FaAlipay } from "react-icons/fa";

const navLinks = [
  { name: "Home", href: "/", icon: FiHome },
  { name: "Categories", href: "/categories", icon: FiGrid },
  { name: "About", href: "/about", icon: FiInfo },
  { name: "Contact", href: "/contact", icon: FiMail },
  { name: "Premium", href: "/premium", icon: FaAlipay, premium: true },
];

const menuVariants = {
  hidden: {
    opacity: 0,
    y: -8,
    transition: { duration: 0.18 },
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.22,
      staggerChildren: 0.045,
    },
  },
};

const menuItemVariants = {
  hidden: { opacity: 0, x: -10 },
  visible: { opacity: 1, x: 0 },
};

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const pathname = usePathname();
  const router = useRouter();

  const { user, loading, logout } = useAuth();

  const accountHref = user?.role === "admin" ? "/admin" : "/profile";

  // Public visitors only see these navigation links.
const visibleNavLinks = user
  ? navLinks
  : navLinks.filter((link) =>
      ["/", "/about", "/contact"].includes(link.href)
    );


  // if(!user) {
  //   navLinks.filter((link => link.href === "/" && link.href === "/about" && link.href === "/contact"))
  // }

  useEffect(() => {
    setMenuOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const closeOnEscape = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setProfileOpen(false);
      }
    };

    window.addEventListener("keydown", closeOnEscape);

    return () => {
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  const isActive = (href) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await logout();
      setMenuOpen(false);
      setProfileOpen(false);
      router.replace("/");
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setLoggingOut(false);
    }
  };

  const closeMenus = () => {
    setMenuOpen(false);
    setProfileOpen(false);
  };

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{
        duration: 0.65,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="sticky top-0 z-50 border-b border-[#E8E0D2]/80 bg-[#FAF5E9]/95 shadow-[0_4px_25px_rgba(23,75,48,0.05)] backdrop-blur-xl"
    >
      <nav
        className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8"
        aria-label="Main navigation"
      >
        {/* Brand */}
        <Link
          href="/"
          onClick={closeMenus}
          className="group flex shrink-0 items-center gap-3"
          aria-label="Rhythm and Frames home"
        >
          <motion.div
            whileHover={{ rotate: -7, scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#00A957] to-[#08743F] text-white shadow-lg shadow-[#009B4D]/20"
          >
            <FiMusic size={23} />
          </motion.div>

          <div className="leading-tight">
            <span className="block text-[17px] font-extrabold tracking-tight text-[#174B30] sm:text-lg">
              Rhythm <span className="text-[#009B4D]">&</span> Frames
            </span>
            <span className="mt-1 block text-[8px] font-bold tracking-[2.1px] text-[#63816D] sm:text-[9px]">
              MUSIC • MOMENTS • MEMORIES
            </span>
          </div>
        </Link>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-1 lg:flex">
          {visibleNavLinks.map((link) => {
            const active = isActive(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative rounded-full px-3.5 py-2.5 text-[13px] font-semibold transition-colors duration-200 ${active
                  ? "text-[#009B4D]"
                  : "text-[#385B45] hover:text-[#009B4D]"
                  }`}
              >
                {link.name}

                {link.premium && (
                  <FaAlipay className="ml-1 inline-block text-[#C28B32]" size={12} />
                )}

                {active && (
                  <motion.span
                    layoutId="navbar-active-indicator"
                    className="absolute inset-x-3 bottom-0 h-[2px] rounded-full bg-[#009B4D]"
                    transition={{
                      type: "spring",
                      stiffness: 380,
                      damping: 30,
                    }}
                  />
                )}
              </Link>
            );
          })}
        </div>

        {/* Desktop account actions */}
        <div className="hidden items-center gap-3 lg:flex">
          {loading ? (
            <div className="flex h-10 w-24 items-center justify-center text-[#63816D]">
              <FiLoader className="animate-spin" size={18} />
            </div>
          ) : user ? (
            <>
              <NotificationBell />

              <Link
                href="/favorites"
                aria-label="My favorites"
                className={`relative rounded-full p-2.5 transition ${isActive("/favorites")
                  ? "bg-[#E6F2E8] text-[#009B4D]"
                  : "text-[#54715C] hover:bg-[#E8F1E8] hover:text-[#009B4D]"
                  }`}
              >
                <FiHeart size={19} />
              </Link>

              {/* Profile dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setProfileOpen((open) => !open)}
                  aria-expanded={profileOpen}
                  aria-haspopup="true"
                  className="flex items-center gap-2 rounded-full border border-[#DDE8DC] bg-white/70 py-1.5 pl-2 pr-3 transition hover:border-[#A8C7AE] hover:bg-white"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E6F2E8] text-[#087C43]">
                    <FiUser size={16} />
                  </span>

                  <span className="max-w-28 truncate text-sm font-semibold text-[#174B30]">
                    {user.name || "My account"}
                  </span>

                  <FiChevronDown
                    size={15}
                    className={`text-[#63816D] transition-transform ${profileOpen ? "rotate-180" : ""
                      }`}
                  />
                </button>

                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.97 }}
                      transition={{ duration: 0.16 }}
                      className="absolute right-0 top-[calc(100%+12px)] w-56 overflow-hidden rounded-2xl border border-[#E5EBDD] bg-white p-2 shadow-xl shadow-[#174B30]/10"
                    >
                      <div className="border-b border-[#EDF1E9] px-3 py-3">
                        <p className="truncate text-sm font-bold text-[#174B30]">
                          {user.name || "Welcome"}
                        </p>
                        <p className="mt-1 text-xs text-[#789080]">
                          {user.role === "admin" ? "Administrator" : "Your account"}
                        </p>
                      </div>

                      <Link
                        href={accountHref}
                        onClick={closeMenus}
                        className="mt-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#385B45] transition hover:bg-[#F0F6EF] hover:text-[#009B4D]"
                      >
                        <FiUser size={16} />
                        {user.role === "admin" ? "Admin Dashboard" : "My Profile"}
                      </Link>

                      <Link
                        href="/favorites"
                        onClick={closeMenus}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#385B45] transition hover:bg-[#F0F6EF] hover:text-[#009B4D]"
                      >
                        <FiHeart size={16} />
                        My Favorites
                      </Link>

                      <Link
                        href="/notifications"
                        onClick={closeMenus}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#385B45] transition hover:bg-[#F0F6EF] hover:text-[#009B4D]"
                      >
                        <FiBell size={16} />
                        Notifications
                      </Link>

                      <button
                        type="button"
                        onClick={handleLogout}
                        disabled={loggingOut}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-60"
                      >
                        {loggingOut ? (
                          <FiLoader className="animate-spin" size={16} />
                        ) : (
                          <FiLogOut size={16} />
                        )}
                        {loggingOut ? "Signing out..." : "Logout"}
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </>
          ) : (
            <Link
              href="/login"
              className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#009B4D] to-[#08743F] px-6 py-2.5 text-sm font-bold text-white shadow-md shadow-[#009B4D]/15 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#009B4D]/20"
            >
              <FiUser size={16} />
              Login
            </Link>
          )}
        </div>

        {/* Mobile actions */}
        <div className="flex items-center gap-2 lg:hidden">
          {user && <NotificationBell />}

          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E0E9DC] text-[#174B30] transition hover:bg-[#E8F1E8]"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={menuOpen ? "close" : "menu"}
                initial={{ rotate: -80, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 80, opacity: 0 }}
                transition={{ duration: 0.16 }}
              >
                {menuOpen ? <FiX size={23} /> : <FiMenu size={23} />}
              </motion.span>
            </AnimatePresence>
          </motion.button>
        </div>
      </nav>

      {/* Mobile navigation panel */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="overflow-hidden border-t border-[#E8E0D2] bg-[#FAF5E9] lg:hidden"
          >
            <motion.div
              variants={menuVariants}
              initial="hidden"
              animate="visible"
              className="space-y-1 px-4 py-4 sm:px-6"
            >
              {visibleNavLinks.map((link) => {
                const Icon = link.icon;
                const active = isActive(link.href);

                return (
                  <motion.div key={link.href} variants={menuItemVariants}>
                    <Link
                      href={link.href}
                      onClick={closeMenus}
                      className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${active
                        ? "bg-[#E6F2E8] text-[#009B4D]"
                        : "text-[#294D39] hover:bg-[#F0EBDD]"
                        }`}
                    >
                      <Icon size={17} />
                      {link.name}

                      {link.premium && (
                        <FaAlipay className="ml-auto text-[#C28B32]" size={15} />
                      )}

                      {active && (
                        <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#009B4D]" />
                      )}
                    </Link>
                  </motion.div>
                );
              })}

              <div className="my-3 border-t border-[#E8E0D2]" />

              {loading ? (
                <div className="flex items-center justify-center gap-2 py-3 text-sm text-[#63816D]">
                  <FiLoader className="animate-spin" />
                  Loading account...
                </div>
              ) : user ? (
                <>
                  <motion.div variants={menuItemVariants}>
                    <Link
                      href="/favorites"
                      onClick={closeMenus}
                      className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-[#294D39] hover:bg-[#F0EBDD]"
                    >
                      <FiHeart size={17} />
                      My Favorites
                    </Link>
                  </motion.div>

                  <motion.div variants={menuItemVariants}>
                    <Link
                      href="/notifications"
                      onClick={closeMenus}
                      className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-[#294D39] hover:bg-[#F0EBDD]"
                    >
                      <FiBell size={17} />
                      Notifications
                    </Link>
                  </motion.div>

                  <motion.div variants={menuItemVariants}>
                    <Link
                      href={accountHref}
                      onClick={closeMenus}
                      className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-[#294D39] hover:bg-[#F0EBDD]"
                    >
                      <FiUser size={17} />
                      {user.role === "admin" ? "Admin Dashboard" : "My Account"}
                    </Link>
                  </motion.div>

                  <motion.div variants={menuItemVariants}>
                    <button
                      type="button"
                      onClick={handleLogout}
                      disabled={loggingOut}
                      className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-60"
                    >
                      {loggingOut ? (
                        <FiLoader className="animate-spin" size={17} />
                      ) : (
                        <FiLogOut size={17} />
                      )}
                      {loggingOut ? "Signing out..." : "Logout"}
                    </button>
                  </motion.div>
                </>
              ) : (
                <motion.div variants={menuItemVariants}>
                  <Link
                    href="/login"
                    onClick={closeMenus}
                    className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#009B4D] to-[#08743F] px-4 py-3 text-sm font-bold text-white shadow-md shadow-[#009B4D]/15"
                  >
                    <FiUser size={17} />
                    Login / Register
                  </Link>
                </motion.div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
