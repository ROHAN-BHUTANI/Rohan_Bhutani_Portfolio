"use client";
import { motion, useReducedMotion } from "framer-motion";
import { BENCH } from "@/lib/content";

const MAX = 2500;
/** Range bars for the recorded laptop benchmark. Nothing here is extrapolated. */
export default function BenchChart() {
  const reduce = useReducedMotion();
  const fmt = (n: number) => (n >= 2000 ? `${(n / 1000).toFixed(1)}k` : String(n));
  return (
    <figure className="mt-6">
      <figcaption className="mb-3 text-sm text-muted">
        Write throughput, ops/s. Laptop-local run, fsync per commit, 16 clients. Bars span the range recorded across runs.
      </figcaption>
      <svg viewBox="0 0 640 170" role="img" aria-label={`Write throughput ranges: 1 node ${BENCH[0].lo} to ${BENCH[0].hi} ops per second; 3-node Raft quorum ${BENCH[1].lo} to ${BENCH[1].hi} ops per second. Laptop local.`} className="w-full">
        {[0, 500, 1000, 1500, 2000, 2500].map((t) => {
          const x = 150 + (t / MAX) * 470;
          return (
            <g key={t}>
              <line x1={x} x2={x} y1="10" y2="124" stroke="rgb(var(--line) / .15)" />
              <text x={x} y="146" textAnchor="middle" fontSize="11" fill="rgb(var(--muted))">{t}</text>
            </g>
          );
        })}
        {BENCH.map((b, i) => {
          const y = 22 + i * 54;
          const x0 = 150 + (b.lo / MAX) * 470;
          const w = ((b.hi - b.lo) / MAX) * 470;
          return (
            <g key={b.label}>
              <text x="140" y={y + 20} textAnchor="end" fontSize="13" fill="rgb(var(--fg))">{b.label}</text>
              <motion.rect x={x0} y={y} height="32" rx="6" fill={i ? "rgb(var(--accent))" : "rgb(var(--accent2))"}
                initial={reduce ? false : { width: 0 }} whileInView={{ width: w }} viewport={{ once: true }}
                transition={{ duration: 1.1, delay: 0.2 + i * 0.25, ease: [0.22, 1, 0.36, 1] }} width={w} />
              <text x={b.hi > 2200 ? x0 - 8 : x0 + w + 8} y={y + 20} textAnchor={b.hi > 2200 ? "end" : "start"} fontSize="13" fontWeight="600" fill="rgb(var(--fg))">{fmt(b.lo)} to {fmt(b.hi)}</text>
            </g>
          );
        })}
        <text x="385" y="164" textAnchor="middle" fontSize="11" fill="rgb(var(--muted))">ops/s (laptop-local)</text>
      </svg>
    </figure>
  );
}
