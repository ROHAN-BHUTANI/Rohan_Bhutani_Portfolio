import { existsSync } from "node:fs";
import { join } from "node:path";
import Hero from "@/components/Hero";
import ActTitle from "@/components/ActTitle";
import Section from "@/components/Section";
import Reveal from "@/components/Reveal";
import Spotlight from "@/components/Spotlight";
import CountUp from "@/components/CountUp";
import Projects from "@/components/Projects";
import SkillGraph from "@/components/SkillGraph";
import LazyRaft from "@/components/LazyRaft";
import Figure from "@/components/Figure";
import { Transcript } from "@/components/VoiceIntro";
import { BOOK, CERTS, EDUCATION, EXPERIENCE, PROFILE, STATS } from "@/lib/content";

export default function Home() {
  // Decided at build time so the page never requests a missing file.
  const hasAudio = existsSync(join(process.cwd(), "public/audio/intro.mp3"));
  return (
    <>
      <Hero hasAudio={hasAudio} />

      <ActTitle act="Act I" word="Prologue" line="The engineer" />
      <Section id="about" title="About">
        <div className="grid gap-8 md:grid-cols-[1.2fr_1fr]">
          <Reveal from="left">
            <div className="card p-6 sm:p-8">
              <p className="text-lg leading-relaxed">{PROFILE.summary}</p>
              <p className="mt-4 leading-relaxed text-muted">
                I try to prove the systems I build work: race-detector tests, fault injection, benchmarks with their caveats written down, and policy checks around anything an AI agent proposes.
              </p>
              <Transcript />
            </div>
            <Spotlight className="mt-5 p-5">
              <p className="text-sm font-semibold text-accent">Education</p>
              <p className="mt-1 font-display text-lg">{EDUCATION.school}</p>
              <p className="text-muted">{EDUCATION.degree} · {EDUCATION.when} · {EDUCATION.cgpa}</p>
            </Spotlight>
          </Reveal>
          <ul className="grid grid-cols-2 content-start gap-4">
            {STATS.map((s, i) => (
              <li key={s.label}>
                <Reveal from="right" delay={i * 0.08} className="h-full">
                  <Spotlight className="h-full p-5">
                    <p className="font-display text-4xl font-semibold text-accent"><CountUp value={s.value} decimals={s.decimals} suffix={s.suffix} /></p>
                    <p className="mt-2 text-sm text-muted">{s.label}</p>
                  </Spotlight>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <ActTitle act="Act II" word="The Work" line="Where it ships" />
      <Section id="experience" title="Experience">
        <ol className="relative space-y-6 border-l border-line/30 pl-6 sm:pl-10">
          {EXPERIENCE.filter((e) => e.points.length > 0).map((e, i) => (
            <li key={e.org} className="relative">
              <span aria-hidden="true" className={`absolute -left-[31px] top-7 h-3 w-3 rounded-full border-2 border-accent sm:-left-[47px] ${e.current ? "bg-accent pulse-dot" : "bg-bg"}`} />
              <Reveal from={i % 2 ? "right" : "left"}>
                <Spotlight className="p-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <h3 className="font-display text-xl font-semibold">{e.org}</h3>
                    <p className="font-mono text-xs text-muted">{e.when}</p>
                  </div>
                  <p className="mt-1 text-accent">
                    {e.role}
                    {e.current && <span className="ml-2 rounded-full bg-accent px-2 py-0.5 align-middle text-xs font-semibold text-bg">Current</span>}
                  </p>
                  {e.badge && <p className="mt-2 inline-block rounded-full border border-accent2/50 px-3 py-1 text-xs text-accent2">{e.badge}</p>}
                  {e.points.length > 0 && (
                    <ul className="mt-3 list-disc space-y-2 pl-5 text-fg/90 marker:text-accent">
                      {e.points.map((p) => <li key={p}>{p}</li>)}
                    </ul>
                  )}
                </Spotlight>
              </Reveal>
            </li>
          ))}
        </ol>
        <Reveal className="mt-5">
          <Spotlight className="p-4 sm:p-5">
            <h3 className="font-display text-lg font-semibold text-accent">Also</h3>
            <ul className="mt-2 space-y-2">
              {EXPERIENCE.filter((e) => e.points.length === 0).map((e) => (
                <li key={e.org} className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <span><span className="font-semibold">{e.org}</span> <span className="text-muted">· {e.role}</span></span>
                  <span className="font-mono text-xs text-muted">{e.when}</span>
                </li>
              ))}
            </ul>
          </Spotlight>
        </Reveal>
      </Section>

      <ActTitle act="Act III" word="Projects" line="Now showing" />
      <Section id="projects" title="Projects">
        <Projects />
        <Reveal className="mt-4">
          <details className="card group p-4">
            <summary className="flex min-h-[44px] cursor-pointer items-center text-sm font-semibold text-accent">Try the cluster: kill the Raft leader and watch a new election (illustration)</summary>
            <p className="mb-3 mt-2 max-w-2xl text-fg/90">This is what the fault-injection tests check in the Raft key-value store.</p>
            <LazyRaft />
          </details>
        </Reveal>
      </Section>

      <ActTitle act="Act IV" word="Toolkit" line="What it runs on" />
      <Section id="skills" title="Skills">
        <div className="grid items-start gap-5 lg:grid-cols-[1.6fr_1fr]">
        <Reveal>
          <div className="card p-4 sm:p-6"><SkillGraph /></div>
        </Reveal>
        <Reveal delay={0.1}>
          <Spotlight className="p-5">
            <h3 className="font-display text-lg font-semibold text-accent">Certifications</h3>
            <ul className="mt-3 space-y-1.5 text-fg/90">{CERTS.map((c) => <li key={c}>{c}</li>)}</ul>
          </Spotlight>
        </Reveal>
        </div>
      </Section>

      <Section id="contact" title="Contact">
        <div className="grid items-end gap-8 md:grid-cols-[1.5fr_1fr]">
        <Reveal>
          <div className="card p-6 sm:p-8">
            <p className="font-display text-2xl leading-snug sm:text-3xl">Open to backend and software engineering roles. Email is the fastest way to reach me.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={`mailto:${PROFILE.email}`} className="btn btn-primary">{PROFILE.email}</a>
              <a href={PROFILE.github} target="_blank" rel="noreferrer" className="btn btn-ghost">GitHub</a>
              <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className="btn btn-ghost">LinkedIn</a>
            </div>
            <p className="mt-3 text-sm text-muted">{PROFILE.location}</p>
          </div>
        </Reveal>
        <div className="h-[24svh] md:h-[34svh]"><Figure /></div>
        </div>
      </Section>

      <section id="writing" aria-label="Writing" className="relative z-10 mx-auto max-w-6xl px-5 pb-4 sm:px-8">
        <Spotlight className="max-w-2xl p-4">
          <p className="font-mono text-xs text-accent">{BOOK.kind} · beyond code</p>
          <h2 className="mt-1 font-display text-lg font-semibold">{BOOK.title} <span className="text-sm font-normal text-muted">by {BOOK.authors}</span></h2>
          <p className="mt-1 text-sm text-muted">{BOOK.meta}.</p>
          <div className="mt-2 flex flex-wrap gap-3">
            <a href={BOOK.href} target="_blank" rel="noreferrer" className="btn btn-ghost !py-2 text-sm">
              View on Pothi <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span>
            </a>
            <a href={BOOK.amazon} target="_blank" rel="noreferrer" className="btn btn-ghost !py-2 text-sm">
              Also on Amazon <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </Spotlight>
      </section>

      <footer className="relative z-10 mx-auto mb-6 max-w-6xl px-5 sm:px-8">
        <div className="max-w-3xl rounded-xl bg-surface/90 p-4 text-xs leading-relaxed text-muted backdrop-blur-sm">
          <p className="font-mono uppercase tracking-[0.3em] text-fg">End credits</p>
          <p className="mt-2">
            Written and designed by Rohan Bhutani. Built with Next.js, React, Tailwind CSS, Framer Motion and three.js (all MIT licensed). Fonts: Space Grotesk, Inter and JetBrains Mono (SIL Open Font License, via Google Fonts). The silk and sky shader is original to this site.
          </p>
          <p className="mt-2">
            Skyline photo by Chris DeSort via Unsplash (Unsplash License). Moon imagery: NASA/GSFC/Arizona State University, Lunar Reconnaissance Orbiter Camera full-Moon mosaic (public domain). Both are graded and layered in the browser.
          </p>
          <p className="mt-2"><a href="#writing" className="inline-flex min-h-[44px] items-center underline">Writing: Ink &amp; Silence</a></p>
          <p>© {new Date().getFullYear()} {PROFILE.name}</p>
        </div>
      </footer>
    </>
  );
}
