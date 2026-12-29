"use client";
import { THEMES, useTheme, type Theme } from "./ThemeProvider";

const LABEL: Record<Theme, string> = { dawn: "Dawn", day: "Day", night: "Night" };

function Icon({ t }: { t: Theme }) {
  const p = { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, "aria-hidden": true };
  if (t === "day")
    return (
      <svg {...p}>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    );
  if (t === "dawn")
    return (
      <svg {...p}>
        <path d="M5 18a7 7 0 0 1 14 0M12 5v3M4.2 10.2l1.6 1.2M19.8 10.2l-1.6 1.2M2 18h20M6 21h12" />
      </svg>
    );
  return (
    <svg {...p}>
      <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
    </svg>
  );
}

export default function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();
  return (
    <div role="radiogroup" aria-label="Theme" className="flex rounded-full border border-line/20 bg-surface/60 p-0.5">
      {THEMES.map((t) => (
        <button
          key={t}
          type="button"
          role="radio"
          aria-checked={theme === t}
          aria-label={LABEL[t]}
          title={LABEL[t]}
          onClick={() => setTheme(t)}
          className={`flex h-7 w-7 items-center sm:h-8 sm:w-8 justify-center rounded-full transition-colors ${
            theme === t ? "bg-accent text-bg" : "text-muted hover:text-fg"
          }`}
        >
          <Icon t={t} />
        </button>
      ))}
    </div>
  );
}
