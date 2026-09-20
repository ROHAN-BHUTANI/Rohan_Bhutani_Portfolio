"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

export default function Section({
  id,
  eyebrow,
  title,
  children,
}: {
  id: string;
  eyebrow?: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="mx-auto max-w-4xl px-6 py-24 sm:px-8">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.7, ease: "easeOut" }}
      >
        {eyebrow && (
          <p className="mb-2 text-sm font-medium uppercase tracking-[0.2em] text-accent-soft">
            {eyebrow}
          </p>
        )}
        <h2 className="mb-10 text-3xl font-semibold tracking-tight sm:text-4xl">
          {title}
        </h2>
        {children}
      </motion.div>
    </section>
  );
}
