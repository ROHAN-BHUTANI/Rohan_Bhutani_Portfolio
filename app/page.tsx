import Hero from "@/components/Hero";
import Section from "@/components/Section";
import Reveal from "@/components/Reveal";
import Spotlight from "@/components/Spotlight";
import CountUp from "@/components/CountUp";
import { BOOK, CERTS, EDUCATION, EXPERIENCE, PROFILE, PROJECTS, SKILLS, STATS } from "@/lib/content";

export default function Home() {
  return (
    <>
      <Hero />

      <Section id="about" index="01" title="About">
        <div className="grid gap-8 md:grid-cols-[1.2fr_1fr]">
          <Reveal from="left">
            <p className="text-lg leading-relaxed text-muted">
              I build back-end and data systems and try to prove they work: race-detector tests, fault injection,
              benchmarks with their caveats written down, and policy checks around anything an AI agent proposes.
              I also reached the JPMorganChase Code for Good finals (about 180 of 60,000+ applicants) and my team took 1st place at Neural Nexus 2.0.
            </p>
            <Spotlight className="mt-6 p-5">
              <p className="text-sm font-semibold text-accent">Education</p>
              <p className="mt-1 font-display text-lg">{EDUCATION.school}</p>
              <p className="text-muted">
                {EDUCATION.degree} · {EDUCATION.when} · {EDUCATION.cgpa}
              </p>
            </Spotlight>
          </Reveal>
          <ul className="grid grid-cols-2 gap-4">
            {STATS.map((s, i) => (
              <li key={s.label}>
                <Reveal from="right" delay={i * 0.08} className="h-full">
                  <Spotlight className="h-full p-5">
                    <p className="font-display text-4xl font-semibold text-accent">
                      <CountUp value={s.value} decimals={s.decimals} suffix={s.suffix} />
                    </p>
                    <p className="mt-2 text-sm text-muted">{s.label}</p>
                  </Spotlight>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section id="experience" index="02" title="Experience">
        <ol className="relative space-y-6 border-l border-line/25 pl-6 sm:pl-10">
          {EXPERIENCE.map((e, i) => (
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
                  {e.badge && <p className="mt-2 inline-block rounded-full border border-accent2/40 px-3 py-1 text-xs text-accent2">{e.badge}</p>}
                  {e.points.length > 0 && (
                    <ul className="mt-3 list-disc space-y-2 pl-5 text-muted marker:text-accent">
                      {e.points.map((p) => (
                        <li key={p}>{p}</li>
                      ))}
                    </ul>
                  )}
                </Spotlight>
              </Reveal>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="projects" index="03" title="Projects">
        <div className="grid gap-6 md:grid-cols-2">
          {PROJECTS.map((p, i) => (
            <Reveal key={p.title} from={p.featured ? "up" : i % 2 ? "right" : "left"} delay={0.05} className={p.featured ? "md:col-span-2" : ""}>
              <Spotlight className="h-full p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="font-display text-2xl font-semibold">{p.title}</h3>
                  <span className="rounded-full border border-line/25 px-3 py-0.5 text-xs text-muted">{p.tag}</span>
                </div>
                <ul className="mt-4 list-disc space-y-2.5 pl-5 text-muted marker:text-accent">
                  {p.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
                {p.note && <p className="mt-4 rounded-xl bg-accent/10 px-4 py-2.5 font-mono text-sm text-fg">{p.note}</p>}
                <ul className="mt-5 flex flex-wrap gap-2" aria-label="Tech stack">
                  {p.stack.map((s) => (
                    <li key={s} className="chip">{s}</li>
                  ))}
                </ul>
                {p.links && (
                  <div className="mt-5 flex flex-wrap gap-3">
                    {p.links.map((l) => (
                      <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="btn btn-ghost !py-2 text-sm">
                        {l.label} <span aria-hidden="true">↗</span>
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    ))}
                  </div>
                )}
              </Spotlight>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section id="skills" index="04" title="Skills">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SKILLS.map((g, i) => (
            <Reveal key={g.label} delay={(i % 3) * 0.08}>
              <Spotlight className="h-full p-5">
                <h3 className="font-display text-lg font-semibold text-accent">{g.label}</h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {g.items.map((s) => (
                    <li key={s} className="chip">{s}</li>
                  ))}
                </ul>
              </Spotlight>
            </Reveal>
          ))}
          <Reveal delay={0.16}>
            <Spotlight className="h-full p-5">
              <h3 className="font-display text-lg font-semibold text-accent">Certifications</h3>
              <ul className="mt-3 space-y-1.5 text-muted">
                {CERTS.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </Spotlight>
          </Reveal>
        </div>
      </Section>

      <Section id="writing" index="05" title="Writing">
        <Reveal from="left">
          <Spotlight className="max-w-2xl p-6 sm:p-8">
            <p className="font-mono text-xs text-accent">{BOOK.kind}</p>
            <h3 className="mt-1 font-display text-3xl font-semibold">{BOOK.title}</h3>
            <p className="mt-3 text-muted">{BOOK.blurb}</p>
          </Spotlight>
        </Reveal>
      </Section>

      <Section id="contact" index="06" title="Contact">
        <Reveal>
          <p className="max-w-xl font-display text-2xl leading-snug sm:text-3xl">
            Open to backend and software engineering roles. Email is the fastest way to reach me.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={`mailto:${PROFILE.email}`} className="btn btn-primary">{PROFILE.email}</a>
            <a href={PROFILE.github} target="_blank" rel="noreferrer" className="btn btn-ghost">GitHub</a>
            <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className="btn btn-ghost">LinkedIn</a>
          </div>
          <p className="mt-3 text-sm text-muted">{PROFILE.location}</p>
        </Reveal>
        <p className="mt-20 text-xs text-muted">© {new Date().getFullYear()} {PROFILE.name}</p>
      </Section>
    </>
  );
}
