import Avatar from "./Avatar";
import Reveal from "./Reveal";
import VoiceIntro from "./VoiceIntro";
import { PROFILE } from "@/lib/content";

export default function Hero() {
  return (
    <section id="top" aria-label="Introduction" className="relative z-10 flex min-h-[100svh] items-center overflow-hidden px-5 pb-16 pt-28 sm:px-8">
      <div aria-hidden="true" className="orb" />
      <div className="mx-auto grid w-full max-w-6xl items-center gap-10 md:grid-cols-[1.4fr_1fr]">
        <div>
          <Reveal>
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-line/20 bg-surface/70 px-3 py-1.5 text-xs font-medium text-muted">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent pulse-dot" />
              Backend SDE intern at Interview Kickstart · B.Tech CSE &apos;27
            </p>
          </Reveal>
          <Reveal delay={0.08}>
            <h1 className="font-display text-[clamp(2.8rem,9vw,6.5rem)] font-semibold leading-[0.95] tracking-tight">
              Rohan <span className="silk-text">Bhutani</span>
            </h1>
          </Reveal>
          <Reveal delay={0.16}>
            <p className="mt-5 font-display text-xl text-muted sm:text-2xl">
              {PROFILE.role} <span aria-hidden="true">·</span> {PROFILE.focus}
            </p>
          </Reveal>
          <Reveal delay={0.24}>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">{PROFILE.summary}</p>
          </Reveal>
          <Reveal delay={0.32} className="mt-9 flex flex-wrap gap-3">
            <a href="#projects" className="btn btn-primary">See my projects</a>
            <a href={PROFILE.github} target="_blank" rel="noreferrer" className="btn btn-ghost">GitHub</a>
            <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className="btn btn-ghost">LinkedIn</a>
          </Reveal>
          <Reveal delay={0.4}>
            <VoiceIntro />
          </Reveal>
        </div>
        <Reveal from="right" delay={0.2}>
          <Avatar />
        </Reveal>
      </div>
    </section>
  );
}
