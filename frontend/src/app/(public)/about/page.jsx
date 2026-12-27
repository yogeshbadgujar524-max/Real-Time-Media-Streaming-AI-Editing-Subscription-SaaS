
"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import {
  FiArrowRight,
  FiCamera,
  FiHeart,
  FiMusic,
  FiPlay,
  FiStar,
  FiUsers,
  FiAward,
  FiCheckCircle,
} from "react-icons/fi";

const fadeUp = {
  hidden: { opacity: 0, y: 35 },
  visible: { opacity: 1, y: 0 },
};

const values = [
  {
    icon: FiHeart,
    title: "Made with Emotion",
    description:
      "Every celebration has a story. We bring together music and photography that capture the feelings behind every moment.",
  },
  {
    icon: FiMusic,
    title: "Music for Memories",
    description:
      "Discover carefully curated wedding songs for Haldi, Sangeet, Baraat, Engagement and every special occasion.",
  },
  {
    icon: FiCamera,
    title: "Moments Worth Keeping",
    description:
      "We celebrate the beauty of wedding photography, from candid smiles to unforgettable celebrations.",
  },
  {
    icon: FiStar,
    title: "A Premium Experience",
    description:
      "We aim to make discovering wedding inspiration simple, beautiful and enjoyable for everyone.",
  },
];

const milestones = [
  {
    number: "01",
    title: "Discover",
    description:
      "Explore music and photography collections made for different wedding ceremonies.",
  },
  {
    number: "02",
    title: "Create",
    description:
      "Find the songs and visual inspiration that match your celebration.",
  },
  {
    number: "03",
    title: "Celebrate",
    description:
      "Bring your wedding moments to life with a soundtrack and memories you love.",
  },
];

const stats = [
  { icon: FiMusic, value: "Music", label: "Curated wedding collections" },
  { icon: FiCamera, value: "Moments", label: "Photography inspiration" },
  { icon: FiUsers, value: "Community", label: "A place for celebrations" },
  { icon: FiAward, value: "Premium", label: "An elevated experience" },
];

export default function AboutPage() {
  return (
    <main className="overflow-hidden bg-[#FAF5E9] text-[#174B30]">



      {/* INTRODUCTION */}
      <section className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:py-28">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.13 } },
          }}
        >
          <motion.span
            variants={fadeUp}
            className="text-xs font-extrabold uppercase tracking-[3px] text-[#009B4D]"
          >
            Welcome to Rhythm & Frames
          </motion.span>

          <motion.h2
            variants={fadeUp}
            className="mt-5 text-4xl font-extrabold leading-tight sm:text-5xl"
          >
            Where Music Meets
            <span className="block text-[#009B4D]">
              Beautiful Memories.
            </span>
          </motion.h2>

          <motion.p
            variants={fadeUp}
            className="mt-7 text-base leading-8 text-[#718273]"
          >
            A wedding is more than a ceremony. It is a collection of emotions,
            traditions, laughter, music and moments that stay with us forever.
          </motion.p>

          <motion.p
            variants={fadeUp}
            className="mt-5 text-base leading-8 text-[#718273]"
          >
            Rhythm & Frames is designed to bring those elements together.
            Discover music for your favourite wedding occasions and explore
            photography that celebrates the beauty of every moment.
          </motion.p>

          <motion.div variants={fadeUp} className="mt-8">
            <Link
              href="/categories"
              className="inline-flex items-center gap-2 font-extrabold text-[#009B4D] transition hover:gap-4"
            >
              Discover our collections
              <FiArrowRight />
            </Link>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 45 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="relative"
        >
          <div className="relative h-[430px] overflow-hidden rounded-[32px] shadow-2xl shadow-[#174B30]/15 sm:h-[520px]">
            <Image
              src="https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=1200"
              alt="Wedding couple celebrating together"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>

          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -bottom-6 -left-3 rounded-2xl border border-[#E9E0CF] bg-white p-5 shadow-xl sm:-left-7"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E6F2E8] text-[#009B4D]">
                <FiHeart size={23} />
              </span>
              <div>
                <p className="font-extrabold text-[#174B30]">
                  Made for Memories
                </p>
                <p className="mt-1 text-xs text-[#718273]">
                  Celebrate every moment
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* MISSION */}
      <section className="relative overflow-hidden bg-[#174B30] px-5 py-24 text-center sm:px-8">
        <div className="absolute -left-32 -top-32 h-80 w-80 rounded-full border border-white/10" />
        <div className="absolute -bottom-40 -right-20 h-96 w-96 rounded-full border border-white/10" />

        <motion.div
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="relative z-10 mx-auto max-w-4xl"
        >
          <span className="text-xs font-extrabold uppercase tracking-[3px] text-[#FFCC00]">
            Our Mission
          </span>

          <h2 className="mt-6 text-3xl font-extrabold leading-tight text-white sm:text-5xl">
            Making Every Celebration
            <span className="block text-[#FFCC00]">
              More Meaningful.
            </span>
          </h2>

          <p className="mx-auto mt-7 max-w-2xl text-base leading-8 text-white/75">
            Our mission is to make wedding inspiration easier to discover.
            We bring music collections and visual inspiration into one
            experience, helping people celebrate their traditions, express
            their style and create lasting memories.
          </p>

          <div className="mx-auto mt-10 h-1 w-24 rounded-full bg-[#FFCC00]" />
        </motion.div>
      </section>

      {/* VALUES */}
      <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <span className="text-xs font-extrabold uppercase tracking-[3px] text-[#009B4D]">
            What matters to us
          </span>
          <h2 className="mt-4 text-4xl font-extrabold">
            The Values Behind Our Vision
          </h2>
          <p className="mt-5 text-sm leading-7 text-[#718273] sm:text-base">
            Everything we create is guided by our love for celebrations,
            meaningful experiences and beautiful memories.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((value, index) => {
            const Icon = value.icon;

            return (
              <motion.article
                key={value.title}
                initial={{ opacity: 0, y: 35 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.55, delay: index * 0.1 }}
                whileHover={{ y: -8 }}
                className="rounded-3xl border border-[#E9E0CF] bg-white p-7 shadow-sm transition-shadow hover:shadow-xl hover:shadow-[#174B30]/10"
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E6F2E8] text-[#009B4D]">
                  <Icon size={26} />
                </span>

                <h3 className="mt-7 text-xl font-extrabold">
                  {value.title}
                </h3>

                <p className="mt-4 text-sm leading-7 text-[#718273]">
                  {value.description}
                </p>
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-[#F0EBDD] px-5 py-24 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-14 text-center">
            <span className="text-xs font-extrabold uppercase tracking-[3px] text-[#009B4D]">
              The experience
            </span>
            <h2 className="mt-4 text-4xl font-extrabold">
              From Inspiration to Celebration
            </h2>
          </div>

          <div className="grid gap-7 md:grid-cols-3">
            {milestones.map((item, index) => (
              <motion.div
                key={item.number}
                initial={{ opacity: 0, y: 35 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.15 }}
                className="relative rounded-3xl bg-white p-8"
              >
                <span className="text-5xl font-black text-[#DCEBDE]">
                  {item.number}
                </span>

                <h3 className="mt-5 text-2xl font-extrabold">
                  {item.title}
                </h3>

                <p className="mt-4 text-sm leading-7 text-[#718273]">
                  {item.description}
                </p>

                {index !== 2 && (
                  <FiArrowRight className="absolute right-7 top-9 hidden text-2xl text-[#009B4D] md:block" />
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* BRAND EXPERIENCE */}
      <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="relative mt-10 h-64 overflow-hidden rounded-3xl sm:h-80">
              <Image
                src="https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=800"
                alt="Wedding photography"
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover"
              />
            </div>
            <div className="relative h-64 overflow-hidden rounded-3xl sm:h-80">
              <Image
                src="https://images.unsplash.com/photo-1465495976277-4387d4b0e4a6?w=800"
                alt="Wedding ceremony"
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover"
              />
            </div>
          </div>

          <div>
            <span className="text-xs font-extrabold uppercase tracking-[3px] text-[#009B4D]">
              One place, many memories
            </span>

            <h2 className="mt-5 text-4xl font-extrabold leading-tight sm:text-5xl">
              Your Wedding Inspiration,
              <span className="block text-[#009B4D]">
                All in One Place.
              </span>
            </h2>

            <p className="mt-6 text-base leading-8 text-[#718273]">
              Whether you're preparing for a Haldi ceremony, planning your
              Sangeet playlist or simply looking for beautiful wedding
              inspiration, Rhythm & Frames is here to help you explore.
            </p>

            <ul className="mt-7 space-y-4">
              {[
                "Explore wedding music by ceremony",
                "Discover free and premium collections",
                "Save your favourite songs",
                "Enjoy wedding photography inspiration",
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-3 text-sm font-semibold text-[#385B45]"
                >
                  <FiCheckCircle className="shrink-0 text-[#009B4D]" />
                  {item}
                </li>
              ))}
            </ul>

            <Link
              href="/categories"
              className="mt-9 inline-flex items-center gap-3 rounded-full bg-[#009B4D] px-7 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-[#009B4D]/15 transition hover:-translate-y-1 hover:bg-[#08743F]"
            >
              Start Exploring
              <FiArrowRight />
            </Link>
          </div>
        </div>
      </section>

      {/* EXPERIENCE HIGHLIGHTS */}
      <section className="bg-white px-5 py-20 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((item, index) => {
            const Icon = item.icon;

            return (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="rounded-3xl border border-[#E9E0CF] bg-[#FAF5E9] p-7 text-center"
              >
                <Icon className="mx-auto text-3xl text-[#009B4D]" />
                <h3 className="mt-4 text-2xl font-extrabold">
                  {item.value}
                </h3>
                <p className="mt-2 text-sm text-[#718273]">
                  {item.label}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="relative overflow-hidden bg-[#103C29] px-5 py-24 text-center sm:px-8">
        <Image
          src="https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=1600"
          alt="Wedding celebration"
          fill
          sizes="100vw"
          className="object-cover opacity-20"
        />

        <div className="absolute inset-0 bg-[#103C29]/75" />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative z-10 mx-auto max-w-3xl"
        >
          <FiHeart className="mx-auto text-4xl text-[#FFCC00]" />

          <h2 className="mt-6 text-4xl font-extrabold leading-tight text-white sm:text-5xl">
            Let's Make Your Moments
            <span className="block text-[#FFCC00]">
              Unforgettable.
            </span>
          </h2>

          <p className="mx-auto mt-6 max-w-xl text-base leading-8 text-white/75">
            Explore the collections, find your favourite music and celebrate
            every moment with Rhythm & Frames.
          </p>

          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <Link
              href="/categories"
              className="inline-flex items-center gap-2 rounded-full bg-[#FFCC00] px-7 py-3.5 text-sm font-extrabold text-[#174B30] transition hover:-translate-y-1 hover:bg-white"
            >
              Explore Collections
              <FiArrowRight />
            </Link>

            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-full border border-white/40 px-7 py-3.5 text-sm font-bold text-white transition hover:bg-white hover:text-[#174B30]"
            >
              Contact Us
            </Link>
          </div>
        </motion.div>
      </section>
    </main>
  );
}
