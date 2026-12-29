"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { stage } from "@/lib/stage";
import { PROFILE } from "@/lib/content";

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Title card on a silk sheet. Drag the handle down, or scroll / swipe / press Enter, to pull the sheet away. */
export default function Curtain() {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const handle = useRef<HTMLButtonElement>(null);
  const skip = useRef<HTMLButtonElement>(null);
  const c = useRef(0);
  const anim = useRef(0);
  const drag = useRef<{ y0: number; c0: number; moved: number } | null>(null);
  const reduced = useRef(false);

  const apply = useCallback((v: number) => {
    c.current = v;
    stage.curtain = v;
    window.dispatchEvent(new Event("stage"));
    const h = window.innerHeight;
    if (card.current) card.current.style.transform = `translateY(${(v * 1.12 * h).toFixed(1)}px)`;
    // Only the part of the page above the sheet's edge is visible while the curtain is closed.
    const clip = `polygon(0 0, 100% 0, 100% ${Math.max(0, (0.06 + 1.04 * v) * h - 28).toFixed(1)}px, 0 ${Math.max(0, (0.06 + 1.04 * v) * h - 28).toFixed(1)}px)`;
    document.querySelectorAll<HTMLElement>("main, header").forEach((el) => (el.style.clipPath = v >= 1 ? "" : clip));
    if (skip.current) { skip.current.style.opacity = v > 0.02 ? "0" : "1"; skip.current.style.pointerEvents = v > 0.02 ? "none" : "auto"; }
    if (handle.current) handle.current.style.top = `${((0.06 + 1.04 * v) * h + 18).toFixed(1)}px`;
  }, []);

  const finish = useCallback(() => {
    stage.open = true;
    try { sessionStorage.setItem("curtain-skipped", "1"); } catch { /* storage unavailable */ }
    window.dispatchEvent(new Event("stage"));
    setOpen(true);
  }, []);

  const to = useCallback(
    (target: number, ms: number) => {
      cancelAnimationFrame(anim.current);
      if (reduced.current) {
        apply(target);
        if (target >= 1) finish();
        return;
      }
      const from = c.current;
      const t0 = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - t0) / ms);
        apply(from + (target - from) * ease(t));
        if (t < 1) anim.current = requestAnimationFrame(step);
        else if (target >= 1) finish();
      };
      anim.current = requestAnimationFrame(step);
    },
    [apply, finish],
  );

  const pull = useCallback(() => {
    if (!stage.open) to(1, 1900);
  }, [to]);

  // setup + lock scroll + inert content
  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const locked = () => document.querySelectorAll("main, header, .skip-link");
    let remembered = false;
    try { remembered = sessionStorage.getItem("curtain-skipped") === "1"; } catch { /* storage unavailable */ }
    if (window.location.hash.length > 1 || remembered) {
      apply(1);
      const t = setTimeout(finish, 0);
      return () => clearTimeout(t);
    }
    // Once per session: mark it as seen now, so a reload mid-intro never shows it again.
    try { sessionStorage.setItem("curtain-skipped", "1"); } catch { /* storage unavailable */ }
    apply(0);
    document.documentElement.style.overflow = "hidden";
    locked().forEach((el) => el.setAttribute("inert", ""));
    handle.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (["ArrowDown", "PageDown", " ", "End"].includes(e.key) && document.activeElement !== handle.current) {
        e.preventDefault();
        pull();
      }
    };
    const onWheel = (e: WheelEvent) => e.deltaY > 8 && pull();
    let ty = 0;
    const onTs = (e: TouchEvent) => (ty = e.touches[0].clientY);
    const onTm = (e: TouchEvent) => {
      if (Math.abs(e.touches[0].clientY - ty) > 50 && !drag.current) pull();
    };
    // Never gate a visitor for long: the sheet pulls itself away after a short pause if nobody touched it.
    const auto = setTimeout(() => { if (!drag.current && c.current === 0) pull(); }, 4500);
    const onResize = () => apply(c.current);
    const onHash = () => {
      cancelAnimationFrame(anim.current);
      apply(1);
      finish();
    };
    window.addEventListener("hashchange", onHash);
    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTs, { passive: true });
    window.addEventListener("touchmove", onTm, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTs);
      window.removeEventListener("touchmove", onTm);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("hashchange", onHash);
      clearTimeout(auto);
      cancelAnimationFrame(anim.current);
    };
  }, [apply, finish, pull]);

  useEffect(() => {
    if (!open) return;
    document.documentElement.style.overflow = "";
    document.querySelectorAll("main, header, .skip-link").forEach((el) => el.removeAttribute("inert"));
    document.getElementById("top")?.focus({ preventScroll: true });
  }, [open]);

  if (open) return null;

  return (
    <div ref={wrap} className="curtain fixed inset-0 z-[90] select-none" aria-label="Opening title card" role="region">
      <div aria-hidden="true" className="curtain-veil absolute inset-0" />
      <div ref={card} className="absolute inset-x-0 top-0 flex h-[100svh] flex-col items-center justify-center px-6 text-center text-[#f4efe6] will-change-transform">
        <p className="fade-in font-mono text-xs uppercase tracking-[0.5em] text-[#ffd9a0] [animation-delay:.3s]">Hello.</p>
        <h1 className="fade-in mt-6 font-display text-[clamp(2.6rem,9vw,7rem)] font-semibold uppercase leading-none tracking-[0.12em] [animation-delay:.7s]">
          Rohan Bhutani
        </h1>
        <p className="fade-in mt-6 max-w-xl text-sm uppercase tracking-[0.28em] text-[#e8e2f5] [animation-delay:1.1s] sm:text-base">
          {PROFILE.role}<br />Backend systems, data &amp; applied ML
        </p>
      </div>
      <button
        ref={handle}
        type="button"
        aria-label="Pull down to enter the portfolio"
        onClick={() => {
          if (!drag.current || drag.current.moved < 6) pull();
        }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          cancelAnimationFrame(anim.current);
          drag.current = { y0: e.clientY, c0: c.current, moved: 0 };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          d.moved = Math.max(d.moved, Math.abs(e.clientY - d.y0));
          apply(Math.min(1, Math.max(0, d.c0 + (e.clientY - d.y0) / (window.innerHeight * 0.9))));
        }}
        onPointerUp={() => {
          const d = drag.current;
          if (d && d.moved >= 6) to(c.current > 0.22 ? 1 : 0, c.current > 0.22 ? 900 : 500);
          setTimeout(() => (drag.current = null), 0);
        }}
        className="curtain-handle absolute left-1/2 top-[calc(6svh+18px)] -translate-x-1/2 touch-none rounded-full border border-[#ffd9a0]/60 bg-black/30 px-6 py-3 text-sm font-medium uppercase tracking-[0.25em] text-[#fff3dc] backdrop-blur-sm"
      >
        <span aria-hidden="true" className="mr-2 inline-block bob">↓</span>
        Pull down to enter
      </button>
      <button ref={skip} type="button" onClick={() => { if (!stage.open) to(1, 450); }}
        className="absolute right-4 top-4 min-h-[44px] rounded-full border border-[#ffd9a0]/40 bg-black/40 px-5 py-2 text-xs uppercase tracking-[0.25em] text-[#fff3dc] backdrop-blur-sm transition-opacity">
        Skip intro
      </button>
    </div>
  );
}
