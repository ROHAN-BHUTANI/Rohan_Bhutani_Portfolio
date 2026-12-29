"use client";
import { useEffect, useRef, useState } from "react";
import { initPointer, livePointer } from "@/lib/pointer";
import { useTheme } from "./ThemeProvider";
import { usePrefersReducedMotion } from "@/lib/useReducedMotion";

const LINES = {
  dawn: "Early start. Good time to read about the Raft key-value store.",
  day: "Hi! I'm Rohan's guide. Poke around, or flip the theme at the top.",
  night: "Lights are low. Your cursor is the torch, so go look around.",
} as const;

/** Original illustrated character (SVG). Eyes follow the pointer, blinks, holds a torch at night. Decorative. */
export default function Avatar() {
  const { theme } = useTheme();
  const root = useRef<SVGSVGElement>(null);
  const eyeL = useRef<SVGGElement>(null);
  const eyeR = useRef<SVGGElement>(null);
  const [blink, setBlink] = useState(false);
  const reduce = usePrefersReducedMotion();

  useEffect(() => {
    initPointer();
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    const look = (now: number) => {
      const svg = root.current;
      if (svg) {
        const r = svg.getBoundingClientRect();
        const p = livePointer(now, false);
        const dx = p.x - (r.left + r.width / 2);
        const dy = p.y - (r.top + r.height * 0.42);
        const d = Math.hypot(dx, dy) || 1;
        const k = Math.min(1, d / 300) * 4.5;
        const t = `translate(${((dx / d) * k).toFixed(2)} ${((dy / d) * k).toFixed(2)})`;
        eyeL.current?.setAttribute("transform", t);
        eyeR.current?.setAttribute("transform", t);
      }
    };
    const loop = (now: number) => {
      look(now);
      raf = requestAnimationFrame(loop);
    };
    if (!mq.matches) raf = requestAnimationFrame(loop);
    let timer = 0;
    const schedule = () => {
      timer = window.setTimeout(() => {
        if (!mq.matches) {
          setBlink(true);
          window.setTimeout(() => setBlink(false), 140);
        }
        schedule();
      }, 2600 + Math.random() * 2600);
    };
    schedule();
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    };
  }, []);

  const night = theme === "night";
  return (
    <div className="relative mx-auto w-full max-w-[320px]">
      <p
        key={theme}
        className="bubble mb-3 rounded-2xl border border-line/20 bg-surface/80 px-4 py-3 text-sm leading-snug text-fg shadow-sm"
      >
        {LINES[theme]}
      </p>
      <svg ref={root} viewBox="0 0 320 340" role="img" aria-label="Illustration of a friendly character with glasses sitting at a desk with a laptop, waving hello" className="avatar-float w-full">
        {/* torso behind the desk */}
        <path d="M52 340c0-66 46-100 108-100s108 34 108 100z" fill="rgb(var(--accent2))" />
        <path d="M130 240l30 36 30-36" fill="none" stroke="rgb(var(--bg))" strokeWidth="6" strokeLinejoin="round" opacity=".6" />
        {/* neck + head */}
        <rect x="140" y="196" width="40" height="46" rx="14" fill="#c98b64" />
        <ellipse cx="160" cy="136" rx="72" ry="80" fill="#e0a07a" />
        <path d="M86 128c-6-60 36-90 78-88 44 2 74 34 68 88-14-28-34-44-68-46-32 0-60 14-78 46z" fill="#1d1a2b" />
        <path d="M102 66c18-22 58-32 86-20" fill="none" stroke="#3a3560" strokeWidth="5" strokeLinecap="round" />
        <ellipse cx="89" cy="144" rx="9" ry="14" fill="#d18f68" />
        <ellipse cx="231" cy="144" rx="9" ry="14" fill="#d18f68" />
        {[124, 196].map((cx, i) => (
          <g key={cx}>
            <ellipse cx={cx} cy="142" rx="15" ry={blink ? 1.5 : 16} fill="#fff" style={{ transition: "ry .08s" }} />
            {!blink && (
              <g ref={i === 0 ? eyeL : eyeR}>
                <circle cx={cx} cy="142" r="7.5" fill="#1d1a2b" />
                <circle cx={cx + 2.5} cy="139" r="2.2" fill="#fff" />
              </g>
            )}
          </g>
        ))}
        <g fill="none" stroke="rgb(var(--accent))" strokeWidth="4.5">
          <rect x="98" y="120" width="52" height="46" rx="16" />
          <rect x="170" y="120" width="52" height="46" rx="16" />
          <path d="M150 142h20M98 138l-10-4M222 138l10-4" strokeLinecap="round" />
        </g>
        <path d="M106 108q18-10 38-2M176 106q20-8 38 2" fill="none" stroke="#1d1a2b" strokeWidth="5" strokeLinecap="round" />
        <path d="M140 192q20 16 40 0" fill="none" stroke="#7a3b2a" strokeWidth="5" strokeLinecap="round" />

        {/* waving arm: behind the desk at rest, raises and waves on load */}
        <g className={reduce ? "arm arm-static" : "arm arm-wave"}>
          <path d="M252 250q6 34 0 70" fill="none" stroke="rgb(var(--accent2))" strokeWidth="24" strokeLinecap="round" />
          <circle cx="252" cy="322" r="15" fill="#e0a07a" />
          <path d="M241 314l-4-14M249 311l-1-17M258 311l3-16M265 316l7-11" stroke="#e0a07a" strokeWidth="6" strokeLinecap="round" />
        </g>

        {/* desk */}
        <rect x="0" y="292" width="320" height="48" rx="6" fill="#6e4a33" />
        <rect x="0" y="292" width="320" height="6" fill="#8a6144" />
        {/* laptop, lid facing us */}
        <path d="M104 296l8-52h96l8 52z" fill="#2b2a3c" />
        <circle cx="160" cy="270" r="7" fill="rgb(var(--accent))" />
        <rect x="96" y="294" width="128" height="6" rx="3" fill="#43415a" />
        {/* mug */}
        <rect x="262" y="270" width="26" height="24" rx="4" fill="rgb(var(--bg))" />
        <path d="M288 276q10 0 10 8t-10 8" fill="none" stroke="rgb(var(--bg))" strokeWidth="4" />
        <path className="steam" d="M270 262q-4-6 0-12M280 262q-4-6 0-12" fill="none" stroke="rgb(var(--fg))" strokeWidth="2" strokeLinecap="round" opacity=".35" />

        {/* left arm resting on the laptop */}
        <path d="M68 246q-14 28 8 44" fill="none" stroke="rgb(var(--accent2))" strokeWidth="22" strokeLinecap="round" />
        <circle cx="84" cy="292" r="11" fill="#e0a07a" />

        {/* torch (night), standing on the desk */}
        <g style={{ opacity: night ? 1 : 0, transition: "opacity .6s" }}>
          <circle cx="36" cy="262" r="40" fill="rgb(255 190 110 / .22)" />
          <rect x="29" y="266" width="14" height="28" rx="5" fill="#4a4660" />
          <path d="M27 266h18l5-10H22z" fill="#69658a" />
          <path d="M36 254c-8-6-7-14 0-21 2 7 11 9 8 21z" fill="rgb(255 190 110)" className="flame" />
        </g>

        <text x="288" y="150" className={reduce ? "hi" : "hi hi-anim"} fontSize="22" fontWeight="700" fill="rgb(var(--accent))" fontFamily="var(--font-space), sans-serif">Hi!</text>
      </svg>
    </div>
  );
}
