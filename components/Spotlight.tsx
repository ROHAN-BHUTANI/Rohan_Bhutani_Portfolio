"use client";
import { useRef } from "react";

/** Card with a soft highlight that follows the pointer over it. */
export default function Spotlight({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const el = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={el}
      className={`card ${className}`}
      onPointerMove={(e) => {
        const r = el.current!.getBoundingClientRect();
        el.current!.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.current!.style.setProperty("--my", `${e.clientY - r.top}px`);
      }}
    >
      {children}
    </div>
  );
}
