"use client";
import { useMemo, useState } from "react";
import { GRAPH_GROUPS, GRAPH_PROJECTS, GRAPH_SKILLS } from "@/lib/content";

const W = 720, H = 460, CX = W / 2, CY = H / 2;
const FILL = ["rgb(var(--accent))", "rgb(var(--accent2))", "#e879a8", "#4fd1a5"];

/** Skill constellation. Pick a project to light up the skills it used; hover or focus a skill to see where it was used. */
export default function SkillGraph() {
  const [proj, setProj] = useState<string | null>(null);
  const [skill, setSkill] = useState<string | null>(null);

  const nodes = useMemo(() => {
    return GRAPH_SKILLS.map((s) => {
      const inGroup = GRAPH_SKILLS.filter((x) => x.group === s.group);
      const idx = inGroup.indexOf(s);
      const base = (s.group / GRAPH_GROUPS.length) * Math.PI * 2 - Math.PI / 4;
      const span = (Math.PI * 2) / GRAPH_GROUPS.length - 0.35;
      const a = base + 0.17 + (idx / Math.max(1, inGroup.length - 1)) * span;
      const rr = 150 + (idx % 2) * 48;
      return { ...s, x: CX + Math.cos(a) * rr * 1.45, y: CY + Math.sin(a) * rr * 0.95 };
    });
  }, []);

  const lit = (s: (typeof nodes)[number]) => (proj ? s.projects.includes(proj) : skill ? s.name === skill : true);
  const activeProjects = skill ? GRAPH_SKILLS.find((s) => s.name === skill)?.projects ?? [] : proj ? [proj] : [];

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Filter skills by project">
        {GRAPH_PROJECTS.map((p) => (
          <button key={p.id} type="button" aria-pressed={proj === p.id}
            onClick={() => { setProj(proj === p.id ? null : p.id); setSkill(null); }}
            className={`min-h-[44px] rounded-full border px-4 py-1.5 text-sm transition-colors ${proj === p.id || activeProjects.includes(p.id) ? "border-accent bg-accent text-bg" : "border-line/30 bg-surface/90 hover:border-accent"}`}>
            {p.label}
          </button>
        ))}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="group" aria-label="Skill constellation">
        {nodes.map((n) =>
          lit(n) && (proj || skill) ? <line key={n.name} x1={CX} y1={CY} x2={n.x} y2={n.y} stroke={FILL[n.group]} strokeOpacity=".35" /> : null,
        )}
        <circle cx={CX} cy={CY} r="34" fill="rgb(var(--surface))" stroke="rgb(var(--accent))" strokeWidth="2" />
        <text x={CX} y={CY + 5} textAnchor="middle" fontSize="14" fontWeight="700" fill="rgb(var(--fg))">Rohan</text>
        {GRAPH_GROUPS.map((g, i) => {
          const a = ((i + 0.5) / GRAPH_GROUPS.length) * Math.PI * 2 - Math.PI / 4;
          return <text key={g} x={CX + Math.cos(a) * 92} y={CY + Math.sin(a) * 62} textAnchor="middle" fontSize="11" letterSpacing="2" fill={FILL[i]} style={{ textTransform: "uppercase" }}>{g}</text>;
        })}
        {nodes.map((n, i) => {
          const on = lit(n);
          return (
            <g key={n.name} tabIndex={0} role="button" aria-label={`${n.name}${n.projects.length ? ", used in " + n.projects.join(", ") : ""}`}
              onMouseEnter={() => !proj && setSkill(n.name)} onMouseLeave={() => setSkill(null)}
              onFocus={() => !proj && setSkill(n.name)} onBlur={() => setSkill(null)}
              className="node cursor-pointer outline-none" style={{ opacity: on ? 1 : 0.22, animationDelay: `${(i % 7) * -0.9}s` }}>
              <circle cx={n.x} cy={n.y} r={on && (proj || skill) ? 9 : 6.5} fill={FILL[n.group]} />
              <circle cx={n.x} cy={n.y} r="16" fill="transparent" className="focus-ring" />
              <text x={n.x} y={n.y - 14} textAnchor="middle" fontSize="12" fontWeight="600" fill="rgb(var(--fg))">{n.name}</text>
            </g>
          );
        })}
      </svg>
      <p className="text-sm text-muted">Skills with no line are listed on the resume but not tied to a project above.</p>
    </div>
  );
}
