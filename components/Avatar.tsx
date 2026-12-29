"use client";
import { useEffect, useRef, useState } from "react";
import { initPointer, livePointer } from "@/lib/pointer";
import { useTheme } from "./ThemeProvider";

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
        const dy = p.y - (r.top + r.height * 0.4);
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
      <svg ref={root} viewBox="0 0 320 340" role="img" aria-label="Illustration of a friendly character with glasses" className="avatar-float w-full">
        {/* shoulders */}
        <path d="M40 340c0-70 50-104 120-104s120 34 120 104z" fill="rgb(var(--accent2))" />
        <path d="M130 236l30 40 30-40" fill="none" stroke="rgb(var(--bg))" strokeWidth="6" strokeLinejoin="round" opacity=".6" />
        {/* neck + head */}
        <rect x="140" y="200" width="40" height="44" rx="14" fill="#c98b64" />
        <ellipse cx="160" cy="140" rx="74" ry="82" fill="#e0a07a" />
        {/* hair */}
        <path d="M84 132c-6-62 38-92 82-90 46 2 76 36 70 90-14-30-34-46-70-48-34 0-62 14-82 48z" fill="#1d1a2b" />
        <path d="M100 70c18-24 60-34 90-22" fill="none" stroke="#3a3560" strokeWidth="5" strokeLinecap="round" />
        {/* ears */}
        <ellipse cx="86" cy="148" rx="9" ry="14" fill="#d18f68" />
        <ellipse cx="234" cy="148" rx="9" ry="14" fill="#d18f68" />
        {/* eyes */}
        {[122, 198].map((cx, i) => (
          <g key={cx}>
            <ellipse cx={cx} cy="146" rx="15" ry={blink ? 1.5 : 16} fill="#fff" style={{ transition: "ry .08s" }} />
            {!blink && (
              <g ref={i === 0 ? eyeL : eyeR}>
                <circle cx={cx} cy="146" r="7.5" fill="#1d1a2b" />
                <circle cx={cx + 2.5} cy="143" r="2.2" fill="#fff" />
              </g>
            )}
          </g>
        ))}
        {/* glasses */}
        <g fill="none" stroke="rgb(var(--accent))" strokeWidth="4.5">
          <rect x="96" y="124" width="52" height="46" rx="16" />
          <rect x="172" y="124" width="52" height="46" rx="16" />
          <path d="M148 146h24M96 142l-10-4M224 142l10-4" strokeLinecap="round" />
        </g>
        {/* brows + smile */}
        <path d="M104 112q18-10 38-2M178 110q20-8 38 2" fill="none" stroke="#1d1a2b" strokeWidth="5" strokeLinecap="round" />
        <path d="M138 198q22 18 44 0" fill="none" stroke="#7a3b2a" strokeWidth="5" strokeLinecap="round" />
        {/* torch (night) */}
        <g style={{ opacity: night ? 1 : 0, transition: "opacity .6s" }}>
          <circle cx="262" cy="240" r="46" fill="rgb(255 190 110 / .22)" />
          <rect x="254" y="236" width="14" height="46" rx="5" fill="#4a4660" />
          <path d="M252 236h18l6-12h-30z" fill="#69658a" />
          <path d="M261 222c-9-7-8-16 0-24 2 8 12 10 9 24z" fill="rgb(255 190 110)" className="flame" />
        </g>
        {/* laptop badge */}
        <rect x="124" y="282" width="72" height="44" rx="6" fill="rgb(var(--bg))" opacity=".9" />
        <text x="160" y="311" textAnchor="middle" fontFamily="monospace" fontSize="17" fontWeight="700" fill="rgb(var(--accent))">{"{ go }"}</text>
      </svg>
    </div>
  );
}
