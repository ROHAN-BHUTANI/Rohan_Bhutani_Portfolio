import Reveal from "./Reveal";

export default function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="relative z-10 mx-auto max-w-6xl scroll-mt-20 px-5 py-16 sm:px-8 md:py-24">
      <Reveal from="left" className="mb-10 md:mb-14">
        <h2 id={`${id}-h`} className="-ml-4 inline-block rounded-2xl bg-surface/60 px-4 py-1 backdrop-blur-sm font-display text-4xl font-semibold uppercase tracking-[0.08em] sm:text-5xl">{title}</h2>
        <span aria-hidden="true" className="mt-4 block h-px w-24 bg-accent" />
      </Reveal>
      {children}
    </section>
  );
}
