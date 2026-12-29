"use client";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { PROFILE } from "@/lib/content";
import { useCurtainOpen } from "@/lib/useCurtainOpen";
import Figure from "./Figure";

/** Movie title card. Pinned (sticky) while the first screen of scroll scales and fades it out. */
export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const open = useCurtainOpen();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.25]);
  const op = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const y = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const words = ["ROHAN", "BHUTANI"];
  return (
    <section id="top" ref={ref} tabIndex={-1} aria-label="Introduction" className="relative z-10 h-[104svh] outline-none">
      <motion.div style={reduce ? undefined : { scale, opacity: op, y }} className="sticky top-0 flex h-[100svh] items-start px-5 pt-24 md:items-center md:pt-0">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-2 md:grid-cols-[1.25fr_1fr] md:gap-6">
          <div className="text-center md:text-left">
<p className="font-mono text-xs uppercase tracking-[0.5em] text-fg">A portfolio in five acts</p>
        <h1 className="mt-6 font-display text-[clamp(2.4rem,11vw,9rem)] md:text-[clamp(3rem,7.6vw,8rem)] font-semibold uppercase leading-[0.95] tracking-[0.06em]" aria-label={PROFILE.name}>
          {words.map((w, wi) => (
            <span key={w} aria-hidden="true" className={`inline-block whitespace-nowrap ${wi === 0 ? "mr-[0.3em]" : ""}`}>
              {w.split("").map((l, i) => (
                <motion.span key={i} className="inline-block"
                  initial={reduce ? false : { opacity: 0, y: 40, filter: "blur(10px)" }}
                  animate={open || reduce ? { opacity: 1, y: 0, filter: "blur(0px)" } : undefined}
                  transition={{ delay: 0.25 + (wi * 6 + i) * 0.045, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>
                  {l}
                </motion.span>
              ))}
            </span>
          ))}
        </h1>
        <motion.p className="mt-7 text-sm uppercase tracking-[0.3em] text-fg sm:text-base"
          initial={reduce ? false : { opacity: 0 }} animate={open || reduce ? { opacity: 1 } : undefined} transition={{ delay: 1.2, duration: 1 }}>
          {PROFILE.role} <span aria-hidden="true">·</span> {PROFILE.focus}
        </motion.p>
        <motion.p className="mt-5 max-w-xl rounded-2xl bg-surface/90 px-5 py-3 text-sm leading-relaxed text-fg backdrop-blur-sm sm:text-base"
          initial={reduce ? false : { opacity: 0 }} animate={open || reduce ? { opacity: 1 } : undefined} transition={{ delay: 1.5, duration: 1 }}>
          Currently backend SDE intern at Interview Kickstart. Class of 2027, B.Tech CSE. Open to backend and software engineering roles.
        </motion.p>
        <motion.div className="mt-5 flex flex-wrap justify-center gap-2.5 md:justify-start"
          initial={reduce ? false : { opacity: 0 }} animate={open || reduce ? { opacity: 1 } : undefined} transition={{ delay: 1.7, duration: 1 }}>
          <a href={`mailto:${PROFILE.email}`} className="btn btn-primary !px-5 !py-2.5 text-sm">Email me</a>
          {PROFILE.resume && <a href={PROFILE.resume} download className="btn btn-primary !px-5 !py-2.5 text-sm">Download resume <span className="font-normal opacity-80">({PROFILE.resumeNote})</span></a>}
          <a href={PROFILE.github} target="_blank" rel="noreferrer" className="btn btn-ghost !px-5 !py-2.5 text-sm">GitHub<span className="sr-only"> (opens in a new tab)</span></a>
          <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className="btn btn-ghost !px-5 !py-2.5 text-sm">LinkedIn<span className="sr-only"> (opens in a new tab)</span></a>
          <a href="#projects" className="btn btn-ghost !px-5 !py-2.5 text-sm">See projects</a>
        </motion.div>
        <motion.a href="#about" className="mt-8 hidden rounded-full bg-surface/60 px-4 py-3.5 font-mono text-xs uppercase tracking-[0.4em] text-fg backdrop-blur-sm sm:inline-block"
          initial={reduce ? false : { opacity: 0 }} animate={open || reduce ? { opacity: 1 } : undefined} transition={{ delay: 2, duration: 1 }}>
          Scroll <span aria-hidden="true" className="inline-block bob">↓</span>
          <span className="sr-only"> to continue</span>
        </motion.a>
                </div>
          <div className="h-[36svh] md:h-[74svh]"><Figure greet /></div>
        </div>
      </motion.div>
    </section>
  );
}
