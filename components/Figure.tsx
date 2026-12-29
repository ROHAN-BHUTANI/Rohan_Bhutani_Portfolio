"use client";
import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";
import { initPointer, pointer } from "@/lib/pointer";
import { useCurtainOpen } from "@/lib/useCurtainOpen";

/**
 * Rohan's chosen illustrated avatar. The artwork itself is never altered. Around it: a rim light and
 * soft shadow that follow the scroll-driven sun, a chest glow that strengthens as night falls,
 * a gentle cursor tilt and an idle breathing motion (transforms only).
 */
export default function Figure({ greet = false, className = "" }: { greet?: boolean; className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const tilt = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const open = useCurtainOpen();

  useEffect(() => {
    if (reduce) return;
    initPointer();
    let raf = 0, visible = true, x = 0, y = 0;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) loop(); });
    io.observe(wrap.current!);
    const loop = () => {
      cancelAnimationFrame(raf);
      if (!visible) return;
      const r = wrap.current!.getBoundingClientRect();
      const tx = pointer.ready ? (pointer.x / window.innerWidth - 0.5) * 2 : 0;
      const ty = pointer.ready ? (pointer.y / window.innerHeight - 0.5) * 2 : 0;
      x += (tx - x) * 0.06; y += (ty - y) * 0.06;
      if (r.bottom > 0) tilt.current!.style.transform = `translate3d(${(x * 10).toFixed(2)}px, ${(y * 4).toFixed(2)}px, 0) rotateY(${(x * 5).toFixed(2)}deg) rotateX(${(-y * 2).toFixed(2)}deg)`;
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [reduce]);

  return (
    <div ref={wrap} className={`figure relative mx-auto flex h-full items-end justify-center ${className}`} style={{ perspective: 900 }}>
      <div aria-hidden="true" className="figure-shadow" />
      <div ref={tilt} className="relative h-full will-change-transform">
        <picture>
          <source srcSet="/hero/rohan.avif" type="image/avif" />
          <source srcSet="/hero/rohan.webp" type="image/webp" />
          <img src="/hero/rohan.png" width={288} height={900} decoding="async" fetchPriority="high"
            alt="Illustrated portrait of Rohan: a young man with black hair and round black glasses, in a black hoodie with a glowing amber code symbol, arms crossed, smiling."
            className="figure-img breathe h-full w-auto max-w-none select-none" draggable={false} />
        </picture>
        <div aria-hidden="true" className="glyph-glow" />
      </div>
      {greet && (
        <motion.p
          aria-hidden="true"
          initial={{ opacity: 0, y: 8 }}
          animate={open && !reduce ? { opacity: [0, 1, 1, 0], y: [8, 0, 0, 0] } : { opacity: 0 }}
          transition={{ delay: 0.6, duration: 4.5, times: [0, 0.1, 0.8, 1] }}
          className="pointer-events-none absolute left-0 top-[8%] z-10 hidden md:block rounded-2xl rounded-br-sm border border-line/20 bg-surface/85 px-4 py-2 text-sm font-medium backdrop-blur-md sm:-left-4">
          Hi, I&apos;m Rohan.
        </motion.p>
      )}
    </div>
  );
}
