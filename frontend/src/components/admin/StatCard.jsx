"use client";

import { motion } from "framer-motion";

export default function StatCard({
  title,
  value,
  icon: Icon,
  color = "#009B4D",
  suffix = "",
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      transition={{ duration: 0.3 }}
      className="rounded-2xl border border-[#E8E0D2] bg-white p-5 shadow-sm"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">
            {title}
          </p>

          <h2 className="mt-3 text-2xl font-extrabold text-[#174B30]">
            {value}{suffix}
          </h2>
        </div>

        <div
          className="flex h-12 w-12 items-center justify-center rounded-xl"
          style={{ backgroundColor: `${color}18`, color }}
        >
          <Icon size={23} />
        </div>
      </div>
    </motion.div>
  );
}