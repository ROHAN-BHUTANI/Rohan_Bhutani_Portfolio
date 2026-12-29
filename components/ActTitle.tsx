"use client";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

/** Full-bleed chapter card; the outlined word drifts sideways as you scroll past (parallax). */
export default function ActTitle({ act, word, line }: { act: string; word: string; line: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x = useTransform(scrollYProgress, [0, 1], ["12%", "-28%"]);
  return (
    <div ref={ref} aria-hidden="true" className="relative z-10 flex h-[9svh] items-end overflow-hidden md:h-[11svh]">
      <motion.p style={{ x: reduce ? 0 : x }} className="outline-text whitespace-nowrap font-display text-[clamp(2.5rem,10vw,6rem)] font-bold uppercase leading-none tracking-tight">
        {word}
      </motion.p>
      <div className="absolute inset-x-0 bottom-2 mx-auto flex max-w-6xl items-center gap-4 rounded-full bg-surface/90 px-6 py-2 font-mono text-xs uppercase tracking-[0.35em] text-fg">
        <span className="text-accent">{act}</span>
        <span className="h-px flex-1 bg-line/30" />
        <span className="hidden sm:inline">{line}</span>
      </div>
    </div>
  );
}
