"use client";
import { motion, useReducedMotion } from "framer-motion";

/** Slide/fade into view once. Direction slides horizontally on wide screens only (see x). */
export default function Reveal({
  children,
  from = "up",
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  from?: "up" | "left" | "right";
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  const x = from === "left" ? -64 : from === "right" ? 64 : 0;
  const y = from === "up" ? 40 : 16;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, x, y, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, x: 0, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
