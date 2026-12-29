// One continuous time of day, driven by scroll progress p in [0, 1].
export type RGB = [number, number, number];
const hex = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as RGB;

type Key = { p: number; top: RGB; bot: RGB; glow: RGB; a: RGB; b: RGB; stars: number; win: number };
const K = (p: number, top: string, bot: string, glow: string, a: string, b: string, stars: number, win: number): Key => ({
  p, top: hex(top), bot: hex(bot), glow: hex(glow), a: hex(a), b: hex(b), stars, win,
});

// daylight -> golden hour -> sunset -> dusk -> night -> deep night
const KEYS: Key[] = [
  K(0.0, "#2f7df0", "#bfe3ff", "#fff0b0", "#2f63d8", "#8fd6ff", 0, 0),
  K(0.25, "#3f6fd8", "#ffb347", "#ffcf4a", "#6a4fd0", "#ffc46b", 0, 0),
  K(0.5, "#3a1470", "#ff4d1f", "#ff7a1a", "#8a1d8f", "#ff6a3d", 0.15, 0.2),
  K(0.7, "#1a0f52", "#b02a7a", "#ff5aa0", "#4b1a8a", "#e0509e", 0.7, 0.8),
  K(0.85, "#040824", "#0a1a5c", "#ffb347", "#0a1a6e", "#2a6cff", 1, 1),
  K(1.0, "#02030c", "#061040", "#ffc04d", "#050c40", "#1f5bff", 1, 1),
];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mix = (a: RGB, b: RGB, t: number): RGB => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ss = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function sample(p: number) {
  p = Math.min(1, Math.max(0, p));
  let i = 0;
  while (i < KEYS.length - 2 && p > KEYS[i + 1].p) i++;
  const k0 = KEYS[i], k1 = KEYS[i + 1];
  const t = ss(0, 1, (p - k0.p) / (k1.p - k0.p));
  // Sun travels an arc and sets at p ~ 0.55; the moon rises as the stars come on.
  const sunVis = 1 - ss(0.5, 0.62, p);
  const sunX = lerp(0.74, 0.2, ss(0, 0.58, p));
  const sunY = lerp(0.8, 0.07, Math.pow(ss(0, 0.58, p), 1.3));
  const stars = lerp(k0.stars, k1.stars, t);
  const win = lerp(k0.win, k1.win, t);
  // Light direction: from the sun by day, a warm glow from the lit city at night.
  const light: [number, number, number] =
    sunVis > 0.3 ? [sunX - 0.5, sunY - 0.4, 0.55] : [0.1, -0.5, 0.6];
  return {
    top: mix(k0.top, k1.top, t), bot: mix(k0.bot, k1.bot, t), glow: mix(k0.glow, k1.glow, t),
    a: mix(k0.a, k1.a, t), b: mix(k0.b, k1.b, t), stars, win, sunX, sunY, sunVis, light,
    moon: ss(0.55, 0.8, p),
  };
}

export const css = (c: RGB) => `rgb(${Math.round(c[0] * 255)} ${Math.round(c[1] * 255)} ${Math.round(c[2] * 255)})`;

/** Tone of the UI: light text/surfaces flip once the sky is dark enough. */
export const TONE_FLIP = 0.5;

/** 07:00 at the top of the page, ~23:30 at the bottom. */
export function clock(p: number) {
  const mins = Math.round(7 * 60 + Math.min(1, Math.max(0, p)) * 16.5 * 60);
  const h = Math.floor(mins / 60) % 24;
  return `${String(h).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;
}

export function scrollProgress() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  return max > 0 ? window.scrollY / max : 0;
}
