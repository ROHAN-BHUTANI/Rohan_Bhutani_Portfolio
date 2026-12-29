"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { NAV, PROFILE } from "@/lib/content";
import { clock, scrollProgress } from "@/lib/timeOfDay";

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const time = useRef<HTMLSpanElement>(null);
  const { scrollYProgress } = useScroll();
  const bar = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.3 });

  useEffect(() => {
    const els = NAV.map((n) => document.getElementById(n.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: "-45% 0px -50% 0px" });
    els.forEach((el) => io.observe(el));
    const tick = () => time.current && (time.current.textContent = clock(scrollProgress()));
    tick();
    window.addEventListener("scroll", tick, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", tick);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <motion.div aria-hidden="true" style={{ scaleX: bar }} className="absolute inset-x-0 top-0 h-[3px] origin-left bg-accent" />
      <nav aria-label="Primary" className="mx-3 mt-3 flex items-center justify-between gap-2 rounded-full border border-line/15 bg-surface/70 px-4 py-2 backdrop-blur-md lg:mx-auto lg:max-w-6xl">
        <a href="#top" className="min-w-0 truncate font-display text-xs font-semibold uppercase tracking-[0.14em] sm:text-base sm:tracking-[0.18em]">
          {PROFILE.name}
        </a>
        <ul className="hidden items-center gap-1 md:flex">
          {NAV.map((n) => (
            <li key={n.id}>
              <a href={`#${n.id}`} aria-current={active === n.id ? "true" : undefined}
                className={`rounded-full px-3 py-1.5 text-sm transition-colors ${active === n.id ? "bg-fg/10 text-fg" : "text-muted hover:text-fg"}`}>
                {n.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-3">
          <span aria-hidden="true" title="In-world time: the sky follows your scroll" className="hidden font-mono text-xs tabular-nums text-muted sm:inline">
            <span ref={time}>07:00</span>
          </span>
          <button type="button" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line/25 md:hidden"
            aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((o) => !o)}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </nav>
      {open && (
        <div id="mobile-menu" className="mx-3 mt-2 rounded-3xl border border-line/15 bg-surface/95 p-3 backdrop-blur-md md:hidden">
          <ul>
            {NAV.map((n) => (
              <li key={n.id}>
                <a href={`#${n.id}`} onClick={() => setOpen(false)} className="block rounded-2xl px-4 py-3 text-lg hover:bg-fg/5">{n.label}</a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
