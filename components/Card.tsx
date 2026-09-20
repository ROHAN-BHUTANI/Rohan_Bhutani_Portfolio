"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

export default function Card({
  title,
  meta,
  children,
}: {
  title: string;
  meta?: string;
  children: ReactNode;
}) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 300, damping: 22 }}
      className="glass mb-5 rounded-2xl p-6"
    >
      <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-lg font-semibold text-white">{title}</h3>
        {meta && (
          <span className="text-sm text-white/50">{meta}</span>
        )}
      </div>
      <div className="text-[15px] leading-relaxed text-white/70">
        {children}
      </div>
    </motion.div>
  );
}
