"use client";
import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { FLOWS, PROJECTS } from "@/lib/content";
import BenchChart from "./BenchChart";

function Flow({ id }: { id: string }) {
  const f = FLOWS[id];
  if (!f) return null;
  return (
    <figure className="mt-6">
      <ol className="grid gap-3 sm:grid-cols-4">
        {f.steps.map((s, i) => (
          <li key={s.name} className="relative rounded-xl border border-accent/40 bg-bg/60 p-4">
            <span className="font-mono text-[10px] text-accent">0{i + 1}</span>
            <p className="font-display text-base font-semibold">{s.name}</p>
            <p className="mt-1 text-xs text-muted">{s.sub}</p>
            {i < f.steps.length - 1 && <span aria-hidden="true" className="absolute -right-3 top-1/2 z-10 hidden -translate-y-1/2 text-accent sm:block">→</span>}
          </li>
        ))}
      </ol>
      <figcaption className="mt-3 text-sm text-muted">{f.caption}</figcaption>
    </figure>
  );
}

/** Netflix-style row of project posters; the selected one opens a detail panel below. */
export default function Projects() {
  const [sel, setSel] = useState(PROJECTS[0].id);
  const row = useRef<HTMLUListElement>(null);
  const reduce = useReducedMotion();
  const p = PROJECTS.find((x) => x.id === sel)!;
  const scroll = (d: number) => row.current?.scrollBy({ left: d * 320, behavior: reduce ? "auto" : "smooth" });
  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <p className="rounded-full bg-surface/90 px-3 py-1 font-mono text-xs uppercase tracking-[0.3em] text-fg">Now showing</p>
        <div className="hidden gap-2 md:flex">
          <button type="button" aria-label="Scroll projects left" onClick={() => scroll(-1)} className="h-11 w-11 rounded-full border border-line/30 bg-surface/90">←</button>
          <button type="button" aria-label="Scroll projects right" onClick={() => scroll(1)} className="h-11 w-11 rounded-full border border-line/30 bg-surface/90">→</button>
        </div>
      </div>
      <ul ref={row} className="no-scrollbar -mx-5 flex snap-x gap-4 overflow-x-auto px-5 pb-4 sm:-mx-8 sm:px-8" aria-label="Projects">
        {PROJECTS.map((x, i) => (
          <li key={x.id} className="snap-start">
            <button type="button" aria-pressed={sel === x.id} onClick={() => setSel(x.id)}
              className={`poster group relative flex h-52 w-60 flex-col justify-between overflow-hidden rounded-2xl border p-5 text-left transition-all duration-300 sm:h-60 sm:w-64 ${sel === x.id ? "border-accent shadow-[0_0_40px_-8px_rgb(var(--accent)/.7)]" : "border-line/20 hover:-translate-y-1 hover:border-accent/60"}`}>
              <span aria-hidden="true" className="poster-art" style={{ ["--h" as string]: i * 62 }} />
              <span className="relative font-mono text-[11px] uppercase tracking-[0.25em] text-white">{x.tag}</span>
              <span className="relative">
                <span className="block font-display text-3xl font-bold leading-none text-white">{x.poster}</span>
                <span className="mt-2 block font-display text-base font-semibold leading-tight text-white">{x.title}</span>
                <span className="mt-2 block font-mono text-[11px] uppercase tracking-[0.15em] text-white/85">{x.access}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <ul className="mb-2 flex flex-wrap gap-x-5 gap-y-1 text-sm" aria-label="All project links">
        {PROJECTS.map((x) => (
          <li key={x.id} className="flex flex-wrap items-center gap-x-2">
            <span className="font-semibold">{x.title}:</span>
            {x.links?.length ? x.links.map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="inline-flex min-h-[44px] items-center text-accent underline underline-offset-2">
                {l.label}<span className="sr-only"> (opens in a new tab)</span>
              </a>
            )) : <span className="text-muted">{x.access}</span>}
          </li>
        ))}
      </ul>

      <AnimatePresence mode="wait">
        <motion.article key={p.id} aria-live="polite"
          initial={reduce ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -12 }} transition={{ duration: 0.45 }}
          className="card mt-4 p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="font-display text-2xl font-semibold sm:text-3xl">{p.title}</h3>
            <span className="rounded-full border border-line/30 px-3 py-0.5 text-xs text-muted">{p.tag}</span>
          </div>
          <dl className="mt-3 grid gap-2 sm:grid-cols-3 sm:gap-3">
            {([["Problem", p.problem], ["Approach", p.approach], ["Result", p.result]] as const).map(([k, v]) => (
              <div key={k} className="rounded-xl border border-line/20 bg-bg/60 p-3">
                <dt className="font-mono text-[11px] uppercase tracking-[0.25em] text-accent">{k}</dt>
                <dd className="mt-1 text-sm leading-snug">{v}</dd>
              </div>
            ))}
          </dl>
          <details className="mt-4 group">
            <summary className="flex min-h-[44px] cursor-pointer items-center text-sm font-semibold text-accent">More detail</summary>
            <ul className="mt-2 list-disc space-y-2.5 pl-5 text-fg/90 marker:text-accent">
              {p.points.map((pt) => <li key={pt}>{pt}</li>)}
            </ul>
            <Flow id={p.id} />
          </details>
          {p.evidence && (
            <p className="mt-4 break-words text-sm"><strong className="font-semibold">{p.id === "raft" ? "How to verify: " : "Evidence: "}</strong>
              {p.evidence.split("`").map((t, i) => (i % 2 ? <code key={i} className="rounded bg-fg/10 px-1 font-mono text-[0.85em]">{t}</code> : t))}
            </p>
          )}
          {p.note && <p className="mt-4 rounded-xl bg-accent/10 px-4 py-2.5 font-mono text-sm">{p.note}</p>}
          {p.id === "raft" && <BenchChart />}
          <ul className="mt-5 flex flex-wrap gap-2" aria-label="Tech stack">
            {p.stack.map((s) => <li key={s} className="chip">{s}</li>)}
          </ul>
          {p.links && (
            <div className="mt-5 flex flex-wrap gap-3">
              {p.links.map((l) => (
                <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="btn btn-ghost !py-2 text-sm">
                  {l.label} <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span>
                </a>
              ))}
            </div>
          )}
        </motion.article>
      </AnimatePresence>
    </div>
  );
}
