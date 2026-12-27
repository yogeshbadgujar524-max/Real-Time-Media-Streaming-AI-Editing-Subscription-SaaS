
"use client";

import Link from "next/link";
import {
    FiArrowRight,
    FiInstagram,
    FiFacebook,
    FiYoutube,
    FiMail,
} from "react-icons/fi";

import {
    SOCIAL_LINKS,
    FOOTER_EXPLORE_LINKS,
    FOOTER_COMPANY_LINKS,
} from "@/constants";

export default function Footer() {
    return (
        <footer className="bg-[#102D20] px-5 pb-8 pt-16 text-white sm:px-8 lg:px-12">
            <div className="mx-auto grid max-w-7xl gap-12 sm:grid-cols-2 lg:grid-cols-4">
                {/* Brand */}
                <div className="sm:col-span-2 lg:col-span-1">
                    <Link
                        href="/"
                        className="font-serif text-3xl font-bold tracking-tight"
                    >
                        Rhythm <span className="text-[#DCC397]">&</span> Frames
                    </Link>

                    <p className="mt-5 max-w-xs text-sm leading-7 text-white/60">
                        Bringing together the rhythm of music and the beauty
                        of memories. Made for celebrations that last forever.
                    </p>

                    {/* Social Links */}
                    <div className="mt-6 flex gap-3">
                        {SOCIAL_LINKS.map(({ name, icon: Icon, href }) => (
                            <a
                                key={name}
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={name}
                                className="grid h-10 w-10 place-items-center rounded-full border border-white/20 text-white/70 transition hover:border-[#DCC397] hover:bg-[#DCC397] hover:text-[#174B30]"
                            >
                                <Icon />
                            </a>
                        ))}
                    </div>
                </div>

                {/* Explore */}
                <div>
                    <h4 className="font-serif text-xl text-[#DCC397]">
                        Explore
                    </h4>

                    <div className="mt-6 flex flex-col gap-4 text-sm text-white/60">
                        {FOOTER_EXPLORE_LINKS.map(({ name, href }) => (
                            <Link
                                key={href}
                                href={href}
                                className="transition hover:text-white"
                            >
                                {name}
                            </Link>
                        ))}
                    </div>
                </div>

                {/* Company */}
                <div>
                    <h4 className="font-serif text-xl text-[#DCC397]">
                        Company
                    </h4>

                    <div className="mt-6 flex flex-col gap-4 text-sm text-white/60">
                        {FOOTER_COMPANY_LINKS.map(({ name, href }) => (
                            <Link
                                key={href}
                                href={href}
                                className="transition hover:text-white"
                            >
                                {name}
                            </Link>
                        ))}
                    </div>
                </div>

                {/* Contact */}
                <div>
                    <h4 className="font-serif text-xl text-[#DCC397]">
                        Stay Connected
                    </h4>

                    <p className="mt-6 text-sm leading-7 text-white/60">
                        Have a question or want to share your story?
                        We'd love to hear from you.
                    </p>

                    <Link
                        href="/contact"
                        className="mt-5 inline-flex items-center gap-3 text-sm font-semibold text-[#DCC397] hover:text-white"
                    >
                        <FiMail />
                        Get in touch
                        <FiArrowRight />
                    </Link>
                </div>
            </div>

            {/* Copyright */}
            <div className="mx-auto mt-16 flex max-w-7xl flex-col justify-between gap-4 border-t border-white/10 pt-7 text-xs text-white/40 sm:flex-row">
                <p>
                    © 2026 Rhythm & Frames. All rights reserved.
                </p>

                <p>
                    Made with love for beautiful celebrations.
                </p>
            </div>
        </footer>
    );
}
