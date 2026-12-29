"use client";
import { useEffect, useRef } from "react";
import { initPointer, livePointer } from "@/lib/pointer";

// Deterministic so server and client markup match.
const STARS = Array.from({ length: 70 }, (_, i) => {
  const r = (n: number) => {
    const s = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453;
    return s - Math.floor(s);
  };
  return { x: r(1) * 100, y: r(2) * 100, s: 1 + r(3) * 1.8, d: r(4) * 6, o: 0.4 + r(5) * 0.6 };
});

/** Fixed sky: crossfaded gradients per theme, stars at night, and the torch dimmer + glow. */
export default function Sky() {
  const dim = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);

  useEffect(() => {
    initPointer();
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    const set = (now: number) => {
      const p = livePointer(now, !mq.matches);
      const v = `${p.x.toFixed(1)}px ${p.y.toFixed(1)}px`;
      dim.current?.style.setProperty("--t", v);
      glow.current?.style.setProperty("--t", v);
    };
    const loop = (now: number) => {
      set(now);
      raf = requestAnimationFrame(loop);
    };
    const move = () => mq.matches && set(performance.now());
    set(performance.now());
    if (!mq.matches) raf = requestAnimationFrame(loop);
    window.addEventListener("pointermove", move, { passive: true });
    const onMq = () => {
      cancelAnimationFrame(raf);
      if (!mq.matches) raf = requestAnimationFrame(loop);
    };
    mq.addEventListener("change", onMq);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      mq.removeEventListener("change", onMq);
    };
  }, []);

  return (
    <>
      <div aria-hidden="true" className="sky sky-day" />
      <div aria-hidden="true" className="sky sky-dawn" />
      <div aria-hidden="true" className="sky sky-night">
        {STARS.map((s, i) => (
          <span
            key={i}
            className="star"
            style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, opacity: s.o, animationDelay: `${s.d}s` }}
          />
        ))}
      </div>
      {/* Torch: darkens the backdrop (not the text) away from the cursor, then adds a warm glow on top. */}
      <div ref={dim} aria-hidden="true" className="torch-dim" />
      <div ref={glow} aria-hidden="true" className="torch-glow" />
    </>
  );
}
