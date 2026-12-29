import Reveal from "./Reveal";

export default function Section({
  id,
  index,
  title,
  children,
}: {
  id: string;
  index: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="relative z-10 mx-auto max-w-6xl scroll-mt-20 px-5 py-20 sm:px-8 md:py-28">
      <Reveal from="left" className="mb-10 flex items-baseline gap-4 md:mb-14">
        <span className="font-mono text-sm text-accent">{index}</span>
        <h2 id={`${id}-h`} className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          {title}
        </h2>
        <span aria-hidden="true" className="hidden h-px flex-1 bg-line/20 sm:block" />
      </Reveal>
      {children}
    </section>
  );
}
