"use client";
import { useEffect, useRef } from "react";
import { initPointer, livePointer } from "@/lib/pointer";
import { stage } from "@/lib/stage";
import { sample, scrollProgress, type RGB } from "@/lib/timeOfDay";

/**
 * The living backdrop: a procedural 2D canvas drawn over the WebGL sky.
 * Sun (core, bloom, god rays, cursor lens flare), a procedurally generated moon,
 * stars, clouds, a four-layer city with lit windows, birds, dust / embers / fireflies
 * and shooting stars. Everything is generated at runtime from a seeded RNG: no images,
 * no third-party assets. Written from scratch for this site.
 */

const TAU = Math.PI * 2;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ss = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a: RGB, b: RGB, t: number): RGB => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const rgba = (c: RGB, a = 1, m = 1) =>
  `rgba(${Math.round(clamp(c[0] * m) * 255)},${Math.round(clamp(c[1] * m) * 255)},${Math.round(clamp(c[2] * m) * 255)},${a})`;
const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const canvasOf = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  return c;
};
const ctx2 = (c: HTMLCanvasElement) => c.getContext("2d")!;

/** Soft round glow sprite (white-ish centre fading to transparent). */
function glowSprite(col: RGB, size = 64) {
  const c = canvasOf(size, size);
  const g = ctx2(c);
  const r = size / 2;
  const gr = g.createRadialGradient(r, r, 0, r, r, r);
  gr.addColorStop(0, rgba(col, 1));
  gr.addColorStop(0.2, rgba(col, 0.55));
  gr.addColorStop(0.5, rgba(col, 0.14));
  gr.addColorStop(1, rgba(col, 0));
  g.fillStyle = gr;
  g.fillRect(0, 0, size, size);
  return c;
}

/** Sun ray burst: thin wedges whose brightness is carried by alpha. */
function raySprite(col: RGB, seed: number, size = 512) {
  const c = canvasOf(size, size);
  const g = ctx2(c);
  const r = rng(seed);
  g.translate(size / 2, size / 2);
  const rad = size / 2;
  for (let i = 0; i < 46; i++) {
    const a = r() * TAU;
    const len = rad * (0.45 + r() * 0.55);
    const half = 0.004 + r() * 0.03;
    g.save();
    g.rotate(a);
    const gr = g.createLinearGradient(0, 0, len, 0);
    gr.addColorStop(0, rgba(col, 0.3 + r() * 0.3));
    gr.addColorStop(0.5, rgba(col, 0.09));
    gr.addColorStop(1, rgba(col, 0));
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(0, -1.5);
    g.lineTo(len, -len * Math.tan(half));
    g.lineTo(len, len * Math.tan(half));
    g.lineTo(0, 1.5);
    g.closePath();
    g.fill();
    g.restore();
  }
  return c;
}

/** Lens-flare ghost: a ring or a soft disc. */
function ghostSprite(col: RGB, ring: boolean, size = 128) {
  const c = canvasOf(size, size);
  const g = ctx2(c);
  const r = size / 2;
  const gr = g.createRadialGradient(r, r, 0, r, r, r);
  if (ring) {
    gr.addColorStop(0, rgba(col, 0));
    gr.addColorStop(0.7, rgba(col, 0.05));
    gr.addColorStop(0.88, rgba(col, 0.55));
    gr.addColorStop(0.96, rgba(col, 0.12));
    gr.addColorStop(1, rgba(col, 0));
  } else {
    gr.addColorStop(0, rgba(col, 0.5));
    gr.addColorStop(0.6, rgba(col, 0.22));
    gr.addColorStop(1, rgba(col, 0));
  }
  g.fillStyle = gr;
  g.fillRect(0, 0, size, size);
  return c;
}

/** Horizontal anamorphic streak. */
function streakSprite(col: RGB) {
  const w = 512, h = 32;
  const c = canvasOf(w, h);
  const g = ctx2(c);
  g.translate(w / 2, h / 2);
  g.scale(1, h / w);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, w / 2);
  gr.addColorStop(0, rgba(col, 0.9));
  gr.addColorStop(0.2, rgba(col, 0.35));
  gr.addColorStop(1, rgba(col, 0));
  g.fillStyle = gr;
  g.fillRect(-w / 2, -w / 2, w, w);
  return c;
}

/* ---------------------------- procedural moon ---------------------------- */

function makeNoise(seed: number) {
  const N = 64;
  const r = rng(seed);
  const lat = new Float32Array(N * N);
  for (let i = 0; i < lat.length; i++) lat[i] = r();
  const at = (x: number, y: number) => lat[(((y % N) + N) % N) * N + (((x % N) + N) % N)];
  const n = (x: number, y: number) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    return lerp(lerp(at(xi, yi), at(xi + 1, yi), u), lerp(at(xi, yi + 1), at(xi + 1, yi + 1), u), v);
  };
  return (x: number, y: number, oct = 4) => {
    let a = 0, amp = 0.5, f = 1, tot = 0;
    for (let i = 0; i < oct; i++) { a += n(x * f, y * f) * amp; tot += amp; amp *= 0.5; f *= 2; }
    return a / tot;
  };
}

// Approximate positions of the near-side seas, in unit-disc coordinates (x right, y down).
const MARIA: [number, number, number][] = [
  [-0.3, -0.32, 0.27], // Imbrium
  [0.1, -0.3, 0.17], // Serenitatis
  [0.3, -0.06, 0.2], // Tranquillitatis
  [-0.56, 0.0, 0.26], // Procellarum
  [-0.22, 0.36, 0.17], // Nubium
  [0.62, -0.2, 0.09], // Crisium
  [0.5, 0.22, 0.13], // Fecunditatis
];

function moonSprite(size = 176, base?: HTMLImageElement) {
  const c = canvasOf(size, size);
  const g = ctx2(c);
  const R = size / 2 - 1.5;
  if (base) {
    // real LRO photomosaic (NASA, public domain): keep its maria and highlands, add a warm tint
    g.drawImage(base, 0, 0, size, size);
    g.globalCompositeOperation = "multiply";
    g.fillStyle = "rgb(246,238,218)";
    g.fillRect(0, 0, size, size);
    g.globalCompositeOperation = "source-over";
  } else {
  const noise = makeNoise(7);
  const img = g.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const ux = (x - size / 2) / R, uy = (y - size / 2) / R;
      let m = 0;
      for (const [mx, my, mr] of MARIA) {
        const d = Math.hypot(ux - mx, (uy - my) * 1.1) / mr;
        const warped = d + 0.8 * (noise(ux * 5 + 11, uy * 5 + 3, 2) - 0.5);
        m = Math.max(m, (1 - ss(0.45, 1.05, warped)) * (0.7 + 0.5 * noise(ux * 9 + 5, uy * 9, 2)));
      }
      const broad = noise(ux * 3.2, uy * 3.2, 2);
      const fine = noise(ux * 22, uy * 22, 2);
      const hi = 0.8 + (broad - 0.5) * 0.22 + (fine - 0.5) * 0.12;
      const v = hi * (1 - 0.36 * m) + (fine - 0.5) * 0.06 * m;
      const warm: RGB = [0.93, 0.9, 0.82], cool: RGB = [0.6, 0.64, 0.72];
      const col = mix(warm, cool, clamp(m) * 0.8);
      const i = (y * size + x) * 4;
      img.data[i] = clamp(col[0] * v) * 255;
      img.data[i + 1] = clamp(col[1] * v) * 255;
      img.data[i + 2] = clamp(col[2] * v) * 255;
      img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  }

  // craters: shadowed floor, bright lit rim on the upper-left, dark inner wall on the lower-right
  const r = rng(21);
  const crater = (ux: number, uy: number, rad: number, strength: number) => {
    const x = size / 2 + ux * R, y = size / 2 + uy * R;
    const fl = g.createRadialGradient(x, y, 0, x, y, rad);
    fl.addColorStop(0, `rgba(45,48,58,${0.34 * strength})`);
    fl.addColorStop(0.85, `rgba(60,62,72,${0.2 * strength})`);
    fl.addColorStop(1, "rgba(60,62,72,0)");
    g.fillStyle = fl;
    g.beginPath(); g.arc(x, y, rad, 0, TAU); g.fill();
    g.lineWidth = Math.max(0.7, rad * 0.16);
    g.strokeStyle = `rgba(255,252,240,${0.42 * strength})`;
    g.beginPath(); g.arc(x, y, rad * 0.94, Math.PI * 0.8, Math.PI * 1.75); g.stroke();
    g.strokeStyle = `rgba(30,32,42,${0.38 * strength})`;
    g.beginPath(); g.arc(x, y, rad * 0.8, Math.PI * 1.8, Math.PI * 2.7); g.stroke();
  };
  for (let i = 0; i < (base ? 40 : 90); i++) {
    const a = r() * TAU, d = Math.sqrt(r()) * 0.93;
    const rad = (1.6 + Math.pow(r(), 3.2) * 13) * (size / 256);
    crater(Math.cos(a) * d, Math.sin(a) * d, rad, 0.55 + r() * 0.45);
  }
  // two bright ray craters (Tycho-like, Copernicus-like)
  const ray = (ux: number, uy: number, n: number, len: number) => {
    const x = size / 2 + ux * R, y = size / 2 + uy * R;
    for (let i = 0; i < n; i++) {
      const a = r() * TAU, l = len * (0.4 + r() * 0.6);
      const gr = g.createLinearGradient(x, y, x + Math.cos(a) * l, y + Math.sin(a) * l);
      gr.addColorStop(0, "rgba(255,255,250,0.28)");
      gr.addColorStop(1, "rgba(255,255,250,0)");
      g.strokeStyle = gr; g.lineWidth = 0.7 + r();
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
    }
    const gl = g.createRadialGradient(x, y, 0, x, y, 7);
    gl.addColorStop(0, "rgba(255,255,250,0.85)"); gl.addColorStop(1, "rgba(255,255,250,0)");
    g.fillStyle = gl; g.beginPath(); g.arc(x, y, 7, 0, TAU); g.fill();
  };
  if (!base) {
    ray(-0.1, 0.62, 26, 70);
    ray(-0.22, -0.02, 14, 34);
  }

  // sphere: limb darkening + a soft terminator, then circular mask
  g.globalCompositeOperation = "source-atop";
  const limb = g.createRadialGradient(size / 2, size / 2, R * 0.55, size / 2, size / 2, R);
  limb.addColorStop(0, "rgba(0,0,0,0)");
  limb.addColorStop(1, "rgba(6,8,20,0.6)");
  g.fillStyle = limb; g.fillRect(0, 0, size, size);
  const term = g.createLinearGradient(size * 0.2, size * 0.25, size * 0.98, size * 0.8);
  term.addColorStop(0, "rgba(4,6,16,0)");
  term.addColorStop(0.62, "rgba(4,6,16,0)");
  term.addColorStop(1, "rgba(4,6,16,0.5)");
  g.fillStyle = term; g.fillRect(0, 0, size, size);
  g.globalCompositeOperation = "destination-in";
  g.fillStyle = "#000";
  g.beginPath(); g.arc(size / 2, size / 2, R, 0, TAU); g.fill();
  g.globalCompositeOperation = "source-over";
  return c;
}

/* -------------------------------- clouds -------------------------------- */

type Pal = { lit: RGB; shade: RGB };
const CLOUD_PAL: Pal[] = [
  { lit: [1, 1, 1], shade: [0.58, 0.68, 0.84] }, // day
  { lit: [1, 0.76, 0.5], shade: [0.5, 0.22, 0.46] }, // sunset
  { lit: [0.46, 0.55, 0.78], shade: [0.07, 0.1, 0.26] }, // night
];
function cloudSprite(seed: number, pal: Pal, w = 520, h = 190) {
  const c = canvasOf(w, h);
  const g = ctx2(c);
  const pass = (lit: boolean) => {
    const r = rng(seed);
    for (let i = 0; i < 38; i++) {
      const fx = 0.1 + 0.8 * r();
      const x = w * fx;
      const edge = 1 - Math.abs(fx - 0.5) * 1.5;
      const rad = (16 + r() * 40) * (0.55 + 0.7 * edge);
      const y = h * 0.66 - rad * (0.2 + r() * 0.9) * edge - (lit ? rad * 0.12 : -rad * 0.14);
      const gr = g.createRadialGradient(x, y - rad * 0.2, 0, x, y, rad);
      const col = lit ? pal.lit : pal.shade;
      gr.addColorStop(0, rgba(col, lit ? 0.9 : 0.75));
      gr.addColorStop(0.6, rgba(col, lit ? 0.45 : 0.4));
      gr.addColorStop(1, rgba(col, 0));
      g.fillStyle = gr;
      g.beginPath(); g.arc(x, y, rad, 0, TAU); g.fill();
    }
  };
  pass(false);
  pass(true);
  g.globalCompositeOperation = "destination-out";
  const cut = g.createLinearGradient(0, h * 0.74, 0, h * 0.97);
  cut.addColorStop(0, "rgba(0,0,0,0)");
  cut.addColorStop(1, "rgba(0,0,0,1)");
  g.fillStyle = cut; g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = "source-over";
  return c;
}

/* --------------------------------- city --------------------------------- */

type Part = { x: number; y: number; w: number; h: number; win: boolean };
type Bld = { parts: Part[]; spire?: { x: number; y: number; w: number; h: number }; ants: { x: number; y: number; h: number }[]; tank?: { x: number; y: number; w: number }; tone: number };
type LayerCfg = { amp: number; haze: number; hmin: number; hmax: number; wmin: number; wmax: number; cell: [number, number]; cover: number };
const LAYERS: LayerCfg[] = [
  { amp: 6, haze: 0.78, hmin: 0.2, hmax: 0.4, wmin: 28, wmax: 64, cell: [4, 5.4], cover: 0.34 },
  { amp: 14, haze: 0.55, hmin: 0.14, hmax: 0.32, wmin: 38, wmax: 88, cell: [5.4, 7.2], cover: 0.38 },
  { amp: 28, haze: 0.3, hmin: 0.08, hmax: 0.25, wmin: 52, wmax: 120, cell: [7.2, 9.4], cover: 0.42 },
  { amp: 50, haze: 0.05, hmin: 0.04, hmax: 0.16, wmin: 70, wmax: 170, cell: [9.6, 12.6], cover: 0.46 },
];
const STATE_P = [0.03, 0.46, 0.88];
const BASE_COL: RGB[] = [[0.12, 0.16, 0.26], [0.27, 0.13, 0.22], [0.03, 0.04, 0.09]];
const RIM_COL: RGB[] = [[1, 0.96, 0.82], [1, 0.58, 0.22], [0.35, 0.45, 0.85]];
const RIM_A = [0.35, 0.95, 0.22];

type LayerGeo = {
  bw: number; bh: number; bs: number; // layer canvas size in css px + backing scale
  blds: Bld[];
  body: HTMLCanvasElement[]; // one per state
  win: HTMLCanvasElement[]; // 3 threshold buckets
  all?: HTMLCanvasElement; // the three buckets merged, used once every window is lit
  flick: { x: number; y: number; w: number; h: number }[];
  lights: { x: number; y: number; ph: number }[];
};

/** Adds a cheap two-level bloom to a canvas of small bright rects (downscale, then upscale additively). */
function bloomBake(c: HTMLCanvasElement, g: CanvasRenderingContext2D) {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  const tmp = canvasOf(c.width / 4, c.height / 4);
  const tg = ctx2(tmp);
  tg.imageSmoothingEnabled = true;
  tg.drawImage(c, 0, 0, tmp.width, tmp.height);
  const tmp2 = canvasOf(c.width / 9, c.height / 9);
  ctx2(tmp2).drawImage(c, 0, 0, tmp2.width, tmp2.height);
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = "high";
  g.globalCompositeOperation = "lighter";
  g.globalAlpha = 0.55;
  g.drawImage(tmp, 0, 0, c.width, c.height);
  g.globalAlpha = 0.5;
  g.drawImage(tmp2, 0, 0, c.width, c.height);
  g.globalCompositeOperation = "source-over";
  g.globalAlpha = 1;
}

function buildLayer(l: number, W: number, H: number, s: number, bs: number, seed: number): LayerGeo {
  const cfg = LAYERS[l];
  const r = rng(seed + l * 101);
  const amp = cfg.amp * s;
  const bw = W + 2 * amp + 60;
  const bh = Math.ceil(cfg.hmax * 1.35 * H + 46 * s + 24);
  const base = bh - 24; // buildings stand on y = base; 24px extra below hides the gap when shifted
  const blds: Bld[] = [];
  const lights: LayerGeo["lights"] = [];
  let x = -r() * 20;
  let tallest = -1, tallestH = 0;
  while (x < bw) {
    const w = (cfg.wmin + (cfg.wmax - cfg.wmin) * r()) * s * (W < 600 ? 0.72 : 1);
    let h = (cfg.hmin + (cfg.hmax - cfg.hmin) * Math.pow(r(), 1.5)) * H;
    if (r() < 0.1) h *= 1.18 + r() * 0.12;
    h = Math.min(h, cfg.hmax * 1.3 * H);
    const k = r();
    const b: Bld = { parts: [{ x, y: base - h, w, h: h + 24, win: true }], ants: [], tone: r() };
    if (k > 0.45 && k < 0.72) {
      const h2 = h * (0.1 + r() * 0.08), w2 = w * 0.68;
      b.parts.push({ x: x + w * 0.16, y: base - h - h2, w: w2, h: h2 + 2, win: true });
      if (r() < 0.6) b.parts.push({ x: x + w * 0.32, y: base - h - h2 - h * 0.06, w: w * 0.36, h: h * 0.06 + 2, win: false });
    } else if (k >= 0.72 && k < 0.86) {
      const sh = h * (0.14 + r() * 0.1);
      b.spire = { x: x + w * 0.5, y: base - h, w: w * 0.34, h: sh };
      b.ants.push({ x: x + w * 0.5, y: base - h - sh, h: (14 + r() * 22) * s });
    } else if (k >= 0.86) {
      b.parts.push({ x: x + w * 0.2, y: base - h - 7 * s, w: w * 0.6, h: 9 * s, win: false });
    }
    if (k < 0.45 && r() < 0.5) b.tank = { x: x + w * (0.15 + r() * 0.5), y: base - h, w: Math.max(6, w * 0.16) };
    if (r() < 0.4) b.ants.push({ x: x + w * (0.1 + r() * 0.8), y: base - h - (b.parts.length > 1 ? 8 * s : 0), h: (7 + r() * 16) * s });
    const topY = Math.min(...b.parts.map((p) => p.y), b.spire ? b.spire.y - b.spire.h : 1e9);
    if (h > tallestH) { tallestH = h; tallest = blds.length; }
    blds.push(b);
    // some towers get a red aviation light at the top of their mast
    if (b.ants.length && (h > cfg.hmax * 0.8 * H || r() < 0.18)) {
      const a = b.ants[0];
      lights.push({ x: a.x, y: Math.min(a.y - a.h, topY) - 1, ph: r() * 2 });
    }
    x += w * (0.78 + r() * 0.22);
  }
  if (tallest >= 0) {
    const a = blds[tallest].ants[0];
    if (a && !lights.some((q) => Math.abs(q.x - a.x) < 2)) lights.push({ x: a.x, y: a.y - a.h - 1, ph: 0.3 });
  }

  // windows: three threshold buckets baked once, with a cheap two-level bloom
  const ws = Math.min(bs, 1);
  const win = [0, 1, 2].map(() => canvasOf(bw * ws, bh * ws));
  const wg = win.map(ctx2);
  wg.forEach((g) => g.scale(ws, ws));
  const flick: LayerGeo["flick"] = [];
  const [cw, ch] = [cfg.cell[0] * s, cfg.cell[1] * s];
  const ww = cw * 0.52, wh = ch * 0.5;
  const rw = rng(seed + l * 977);
  const warm = ["rgb(255,206,120)", "rgb(255,184,92)", "rgb(255,222,150)"];
  const cool = ["rgb(176,216,255)", "rgb(206,230,255)"];
  const dim = 1 - cfg.haze * 0.35;
  for (const b of blds) {
    for (const p of b.parts) {
      if (!p.win || p.w < 10 * s) continue;
      const cols = Math.max(1, Math.floor((p.w - 4 * s) / cw));
      const ph = p.y + p.h > base ? p.h - 24 : p.h;
      const rows = Math.max(1, Math.floor((ph - 4 * s) / ch));
      const ox = p.x + (p.w - cols * cw) / 2 + (cw - ww) / 2;
      for (let ry = 0; ry < rows; ry++) {
        const floor = rw();
        for (let cx = 0; cx < cols; cx++) {
          if (rw() > cfg.cover) continue;
          const th = 0.55 * rw() + 0.45 * floor;
          const bucket = th < 0.34 ? 0 : th < 0.67 ? 1 : 2;
          const px = ox + cx * cw, py = p.y + 3 * s + ry * ch + (ch - wh) / 2;
          const isCool = rw() < 0.2;
          const g = wg[bucket];
          g.globalAlpha = dim * (0.5 + 0.4 * rw());
          g.fillStyle = isCool ? cool[(rw() * cool.length) | 0] : warm[(rw() * warm.length) | 0];
          g.fillRect(px, py, ww, wh);
          if (rw() < 0.015 && flick.length < 24) flick.push({ x: px, y: py, w: ww, h: wh });
        }
      }
    }
  }
  win.forEach((c, i) => bloomBake(c, wg[i]));

  const geo: LayerGeo = { bw, bh, bs, blds, body: [], win, flick, lights };
  return geo;
}

function paintBody(geo: LayerGeo, l: number, si: number, s: number) {
  const cfg = LAYERS[l];
  const c = canvasOf(geo.bw * geo.bs, geo.bh * geo.bs);
  const g = ctx2(c);
  g.scale(geo.bs, geo.bs);
  const k = sample(STATE_P[si]);
  const hazeT: RGB = [k.bot[0] * 0.8, k.bot[1] * 0.8, k.bot[2] * 0.85];
  const layerCol = mix(BASE_COL[si], hazeT, cfg.haze * (si === 2 ? 0.7 : 1));
  const rim = RIM_COL[si], rimA = RIM_A[si] * (1 - cfg.haze * 0.55);
  const rt = Math.max(1, 1.7 * s * (1 - l * 0.12));
  for (const b of geo.blds) {
    const col = layerCol.map((v) => v * (0.8 + 0.32 * b.tone)) as RGB;
    const top = mix(col, rim, 0.1 * (si === 1 ? 1.4 : 1));
    const bot = mix(col, k.bot, 0.25);
    for (const p of b.parts) {
      const gr = g.createLinearGradient(0, p.y, 0, p.y + p.h);
      gr.addColorStop(0, rgba(top));
      gr.addColorStop(1, rgba(bot));
      g.fillStyle = gr;
      g.fillRect(p.x, p.y, p.w, p.h);
      g.fillStyle = rgba(rim, rimA);
      g.fillRect(p.x, p.y, p.w, rt);
      g.fillStyle = rgba(rim, rimA * 0.5);
      g.fillRect(p.x, p.y, rt * 0.8, p.h);
    }
    if (b.spire) {
      const sp = b.spire;
      g.fillStyle = rgba(top);
      g.beginPath();
      g.moveTo(sp.x - sp.w / 2, sp.y + 1);
      g.lineTo(sp.x - sp.w * 0.06, sp.y - sp.h);
      g.lineTo(sp.x + sp.w * 0.06, sp.y - sp.h);
      g.lineTo(sp.x + sp.w / 2, sp.y + 1);
      g.closePath();
      g.fill();
      g.fillStyle = rgba(rim, rimA * 0.8);
      g.fillRect(sp.x - sp.w * 0.06, sp.y - sp.h, sp.w * 0.06, sp.h);
    }
    g.fillStyle = rgba(top);
    for (const a of b.ants) g.fillRect(a.x - 0.6 * s, a.y - a.h, 1.2 * s, a.h);
    if (b.tank) {
      const t = b.tank, th = t.w * 0.9;
      g.fillStyle = rgba(mix(col, [0, 0, 0], 0.25));
      g.fillRect(t.x - t.w / 2, t.y - th - 3 * s, t.w, th);
      g.beginPath();
      g.moveTo(t.x - t.w * 0.58, t.y - th - 3 * s);
      g.lineTo(t.x, t.y - th - 3 * s - t.w * 0.38);
      g.lineTo(t.x + t.w * 0.58, t.y - th - 3 * s);
      g.fill();
      g.fillRect(t.x - t.w * 0.38, t.y - 3 * s, 1.2 * s, 3 * s);
      g.fillRect(t.x + t.w * 0.3, t.y - 3 * s, 1.2 * s, 3 * s);
      g.fillStyle = rgba(rim, rimA * 0.7);
      g.fillRect(t.x - t.w / 2, t.y - th - 3 * s, t.w, 1);
    }
  }
  return c;
}

/* ------------------------- real photo skyline plate ------------------------- */
// Source: Chris DeSort, Unsplash License. The sky is cut out offline (scripts/prepare-photos.mjs); what is left is a
// grayscale facade-detail map with an alpha silhouette. It is graded here per time of day, like the drawn layers.
type Plate = { states: HTMLCanvasElement[]; win: HTMLCanvasElement[]; all?: HTMLCanvasElement; pw: number; ph: number; bs: number };
const PLATE_ASPECT = 2400 / 658;

function plateSize(W: number, H: number) {
  const ph0 = clamp(W * 1.08 / PLATE_ASPECT, H * 0.3, H * 0.52);
  return { pw: ph0 * PLATE_ASPECT, ph: ph0 };
}

function paintPlate(img: HTMLImageElement, W: number, H: number, s: number, bs: number, si: number) {
  const { pw, ph } = plateSize(W, H);
  const c = canvasOf(pw * bs, ph * bs);
  const g = ctx2(c);
  g.imageSmoothingQuality = "high";
  const k = sample(STATE_P[si]);
  const hazeT: RGB = [k.bot[0] * 0.8, k.bot[1] * 0.8, k.bot[2] * 0.85];
  const col = mix(BASE_COL[si], hazeT, 0.14 * (si === 2 ? 0.7 : 1));
  const rim = RIM_COL[si];
  const sil = (color: string) => {
    const t = canvasOf(c.width, c.height);
    const tg = ctx2(t);
    tg.drawImage(img, 0, 0, t.width, t.height);
    tg.globalCompositeOperation = "source-in";
    tg.fillStyle = color;
    tg.fillRect(0, 0, t.width, t.height);
    return t;
  };
  // rim light on the upper-left edges
  g.globalAlpha = RIM_A[si] * 0.8;
  g.drawImage(sil(rgba(rim)), -1.6 * s * bs, -1.8 * s * bs);
  g.globalAlpha = 1;
  // body: state colour modulated by the photographed facade detail
  const body = canvasOf(c.width, c.height);
  const bg = ctx2(body);
  bg.fillStyle = rgba(mix(col, [1, 1, 1], 0.06), 1, 1.5);
  bg.fillRect(0, 0, body.width, body.height);
  bg.globalCompositeOperation = "multiply";
  bg.globalAlpha = 0.9;
  bg.drawImage(img, 0, 0, body.width, body.height);
  bg.globalAlpha = 1;
  bg.globalCompositeOperation = "destination-in";
  bg.drawImage(img, 0, 0, body.width, body.height);
  g.drawImage(body, 0, 0);
  // slight haze toward the base
  g.globalCompositeOperation = "source-atop";
  const hz = g.createLinearGradient(0, 0, 0, c.height);
  hz.addColorStop(0, rgba(k.bot, 0));
  hz.addColorStop(1, rgba(k.bot, 0.16));
  g.fillStyle = hz;
  g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = "source-over";
  return c;
}

function paintPlateWindows(img: HTMLImageElement, W: number, H: number, s: number, bs: number) {
  const { pw, ph } = plateSize(W, H);
  const ws = Math.min(bs, 1);
  const win = [0, 1, 2].map(() => canvasOf(pw * ws, ph * ws));
  const wg = win.map(ctx2);
  wg.forEach((g) => g.scale(ws, ws));
  const u = pw / 1600; // plate pixels -> css px
  const cw = 7 * s * Math.max(u, 0.6), ch = 9.2 * s * Math.max(u, 0.6);
  const r = rng(4242);
  const warm = ["rgb(255,206,120)", "rgb(255,184,92)", "rgb(255,222,150)"];
  const cool = ["rgb(176,216,255)", "rgb(206,230,255)"];
  for (let y = ph * 0.12; y < ph - 6; y += ch) {
    const floor = r();
    for (let x = 0; x < pw; x += cw) {
      if (r() > 0.4) continue;
      const th = 0.55 * r() + 0.45 * floor;
      const g = wg[th < 0.34 ? 0 : th < 0.67 ? 1 : 2];
      g.globalAlpha = 0.5 + 0.35 * r();
      g.fillStyle = r() < 0.2 ? cool[(r() * 2) | 0] : warm[(r() * 3) | 0];
      g.fillRect(x, y, cw * 0.5, ch * 0.5);
    }
  }
  // keep windows only on the building silhouette
  win.forEach((c, i) => {
    const g = wg[i];
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    g.globalCompositeOperation = "destination-in";
    g.drawImage(img, 0, 0, c.width, c.height);
    g.globalCompositeOperation = "source-over";
    bloomBake(c, g);
  });
  return win;
}

/* --------------------------------- scene --------------------------------- */

type Sprites = {
  sGlow: Record<"white" | "warm" | "red" | "fire" | "ember" | "moon", HTMLCanvasElement>;
  rays: HTMLCanvasElement[]; rays2: HTMLCanvasElement[]; streak: HTMLCanvasElement[]; ghosts: HTMLCanvasElement[];
  moon: HTMLCanvasElement; clouds: HTMLCanvasElement[][];
};
type Cloud = { shape: number; x: number; y: number; sc: number; v: number; d: number; front: boolean };
type Bird = { x: number; y: number; v: number; ph: number; sz: number; wob: number };
type Mote = { x: number; y: number; vx: number; vy: number; r: number; ph: number; sp: number };

export default function Scene() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    initPointer();
    const canvas = ref.current!;
    const g = canvas.getContext("2d", { alpha: true })!;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const small = window.matchMedia("(max-width: 767px)");

    // Sprites and city layers are built in small timed jobs so the first paint is never blocked.
    const sp = {} as Sprites;
    let spReady = false;
    let gen = 0;
    const queue: (() => void)[] = [];
    let pumping = 0;
    let started = false;
    const pump = () => {
      pumping = 0;
      const job = queue.shift();
      if (job) { job(); pumping = window.setTimeout(pump, 0); }
    };
    const enqueue = (jobs: (() => void)[]) => {
      queue.push(...jobs);
      if (started && !pumping) pumping = window.setTimeout(pump, 0);
    };
    enqueue([
      () => {
        sp.sGlow = { white: glowSprite([1, 1, 1]), warm: glowSprite([1, 0.78, 0.4]), red: glowSprite([1, 0.15, 0.1]), fire: glowSprite([0.8, 1, 0.4]), ember: glowSprite([1, 0.5, 0.15]), moon: glowSprite([0.7, 0.8, 1], 128) };
        sp.rays = [raySprite([1, 0.95, 0.8], 5), raySprite([1, 0.55, 0.22], 9)];
        sp.rays2 = [raySprite([1, 0.95, 0.8], 15), raySprite([1, 0.5, 0.2], 19)];
        sp.streak = [streakSprite([1, 0.92, 0.75]), streakSprite([1, 0.5, 0.2])];
        sp.ghosts = [
          ghostSprite([1, 0.6, 0.3], true), ghostSprite([0.4, 0.8, 1], false), ghostSprite([1, 0.4, 0.7], true),
          ghostSprite([1, 0.9, 0.5], false), ghostSprite([0.5, 1, 0.8], true), ghostSprite([1, 0.7, 0.4], false),
        ];
        sp.clouds = [];
      },
      () => { sp.moon = moonSprite(176); },
      ...[0, 1, 2].map((shape) => () => { sp.clouds[shape] = CLOUD_PAL.map((p) => cloudSprite(31 + shape * 7, p)); }),
      () => { spReady = true; kick(); photoTimer = window.setTimeout(loadPhotos, 2500); },
    ]);
    // start when the browser is idle (never competes with first paint or hydration)
    const idle = (window as unknown as { requestIdleCallback?: (cb: () => void, o: { timeout: number }) => number }).requestIdleCallback;
    const startPump = () => { started = true; if (!pumping) pumping = window.setTimeout(pump, 0); };
    if (idle) idle(startPump, { timeout: 2500 }); else window.setTimeout(startPump, 1500);

    let W = 0, H = 0, dpr = 1, s = 1;
    let plate: Plate | null = null;
    let plateImg: HTMLImageElement | null = null;
    let plateBs = 1;
    let photoTimer = 0;
    let layers: LayerGeo[] = [];
    let cl: Cloud[] = [], birds: Bird[] = [], motes: Mote[] = [];
    let stars: { x: number; y: number; r: number; th: number; ph: number; sp: number }[] = [];
    let reduced = mq.matches;
    let ps = scrollProgress();
    let raf = 0, running = false, last = performance.now();
    const par = { x: 0, y: 0 };
    let shoot: { x: number; y: number; vx: number; vy: number; t: number; life: number } | null = null;
    let nextShoot = 4;
    let slow = 0, quality = 1, frames = 0;

    const loadImg = (src: string) =>
      new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
    const buildPlate = () => {
      if (!plateImg || !W) return;
      const img = plateImg, mine = gen, bs = plateBs;
      const states: HTMLCanvasElement[] = [];
      let win: HTMLCanvasElement[] = [];
      enqueue([
        ...STATE_P.map((_, si) => () => { if (mine === gen) states[si] = paintPlate(img, W, H, s, bs, si); }),
        () => { if (mine === gen) win = paintPlateWindows(img, W, H, s, bs); },
        () => {
          if (mine !== gen) return;
          const { pw, ph } = plateSize(W, H);
          plate = { states, win, pw, ph, bs };
          kick();
        },
      ]);
    };
    const loadPhotos = () => {
      // Real photos (licences in README). If either fails to load, the drawn city / moon stay in place.
      const avif = document.createElement("canvas").toDataURL("image/avif").startsWith("data:image/avif");
      const wide = Math.min(window.innerWidth, 1600) > 1000 ? 1600 : 900;
      loadImg(`/photos/skyline-${wide}.${avif ? "avif" : "webp"}`).then((i) => { plateImg = i; buildPlate(); }).catch(() => {});
      loadImg("/photos/moon-256.webp").then((i) => { sp.moon = moonSprite(176, i); kick(); }).catch(() => {});
    };

    const build = () => {
      W = window.innerWidth; H = window.innerHeight;
      s = clamp(H / 900, 0.75, 1.4);
      dpr = Math.min(window.devicePixelRatio || 1, small.matches ? 1 : 1);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      const bs = Math.min(dpr, 2200 / W);
      layers = [];
      plate = null;
      const mine = ++gen;
      const geos: LayerGeo[] = [];
      const jobs: (() => void)[] = [];
      LAYERS.forEach((_, l) => {
        jobs.push(() => { if (mine === gen) { geos[l] = buildLayer(l, W, H, s, bs, 1234); geos[l].body = []; } });
        STATE_P.forEach((_, si) => jobs.push(() => { if (mine === gen) geos[l].body[si] = paintBody(geos[l], l, si, s); }));
      });
      jobs.push(() => { if (mine === gen) { layers = geos; kick(); } });
      enqueue(jobs);
      plateBs = bs;
      buildPlate();
      const r = rng(77);
      const mobile = small.matches;
      cl = Array.from({ length: mobile ? 3 : 8 }, (_, i) => ({
        shape: i % 3, x: r() * (W + 520), y: H * (0.06 + r() * 0.34), sc: 0.6 + r() * 0.9,
        v: 4 + r() * 9, d: 0.4 + r() * 0.8, front: i < 2,
      }));
      birds = Array.from({ length: mobile ? 2 : 6 }, () => ({
        x: r() * W, y: H * (0.1 + r() * 0.3), v: 40 + r() * 40, ph: r() * TAU, sz: (6 + r() * 5) * s, wob: r() * TAU,
      }));
      motes = Array.from({ length: mobile ? 14 : 70 }, () => ({
        x: r() * W, y: H * (0.1 + r() * 0.85), vx: (r() - 0.5) * 6, vy: -(2 + r() * 8), r: 0.6 + r() * 1.8, ph: r() * TAU, sp: 0.6 + r() * 1.4,
      }));
      stars = Array.from({ length: mobile ? 60 : 230 }, () => ({
        x: r() * W, y: r() * H * 0.62, r: 0.4 + Math.pow(r(), 4) * 1.5, th: r(), ph: r() * TAU, sp: 1 + r() * 3,
      }));
    };

    const draw = (now: number, still = false) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!still && !reduced) {
        frames++;
        if (dt > 0.026) slow++; else slow = Math.max(0, slow - 0.5);
        if (frames > 120 && slow > 60 && quality > 0.5) quality = 0.5; // shed load on slow machines
      }
      const t = reduced ? 4 : now / 1000;
      const target = scrollProgress();
      ps += (target - ps) * (reduced ? 1 : Math.min(1, dt * 5));
      const p = ps;
      const k = sample(p);
      const dayW = 1 - ss(0.12, 0.4, p);
      const nightW = ss(0.56, 0.82, p);
      const duskW = clamp(1 - dayW - nightW);
      const low = 1 - ss(0.1, 0.6, k.sunY);

      const pt = livePointer(now, !reduced);
      const nx = reduced ? 0 : pt.x / W - 0.5, ny = reduced ? 0 : pt.y / H - 0.5;
      par.x += (nx - par.x) * (reduced ? 1 : 0.06);
      par.y += (ny - par.y) * (reduced ? 1 : 0.06);

      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      if (!spReady) return;
      const { sGlow, rays, rays2, streak, ghosts, moon, clouds } = sp;
      const edge = stage.open ? H + 10 : (0.06 + 1.04 * stage.curtain) * H - 0.03 * H;
      if (edge <= 0) return;
      g.save();
      g.beginPath(); g.rect(0, 0, W, edge); g.clip();

      const sunX = k.sunX * W - par.x * 10, sunY = (1 - k.sunY) * H - par.y * 6;
      const R = clamp(Math.min(W, H) * 0.048, 26, 58);
      const tint = mix([1, 0.97, 0.86], [1, 0.6, 0.26], low);

      // horizon glow behind everything
      if (k.sunVis > 0.01) {
        const hy = H * 0.8;
        const hg = g.createRadialGradient(sunX, hy, 0, sunX, hy, W * 0.75);
        hg.addColorStop(0, rgba(tint, 0.5 * low * k.sunVis));
        hg.addColorStop(0.45, rgba(k.glow, 0.2 * low * k.sunVis));
        hg.addColorStop(1, rgba(k.glow, 0));
        g.fillStyle = hg; g.fillRect(0, 0, W, H);
      }

      // stars
      if (k.stars > 0.01) {
        g.fillStyle = "#fff";
        for (const st of stars) {
          const on = ss(st.th * 0.9, st.th * 0.9 + 0.12, k.stars);
          if (on <= 0) continue;
          const tw = reduced ? 0.8 : 0.62 + 0.38 * Math.sin(t * st.sp + st.ph);
          const a = on * tw * (0.35 + 0.65 * ss(H * 0.62, H * 0.05, st.y));
          const x = st.x - par.x * 4, y = st.y - par.y * 3;
          g.globalAlpha = a;
          if (st.r > 1.2) {
            g.drawImage(sGlow.white, x - 5, y - 5, 10, 10);
          }
          g.fillRect(x - st.r / 2, y - st.r / 2, st.r, st.r);
        }
        g.globalAlpha = 1;
      }

      // clouds (back)
      const drawCloud = (c: Cloud, aMul: number) => {
        const w = 520 * c.sc, h = 190 * c.sc;
        const span = W + w + 60;
        const x = ((c.x + (reduced ? 0 : t * c.v * c.d) ) % span) - w - par.x * 24 * c.d;
        const y = c.y - par.y * 10 * c.d;
        const wts = [dayW, duskW, nightW];
        for (let i = 0; i < 3; i++) {
          if (wts[i] < 0.02) continue;
          g.globalAlpha = wts[i] * aMul * (i === 2 ? 0.55 : i === 1 ? 0.85 : 0.9);
          g.drawImage(clouds[c.shape][i], x, y, w, h);
        }
        g.globalAlpha = 1;
      };
      for (const c of cl) if (!c.front) drawCloud(c, 1);

      // moon
      if (k.moon > 0.01) {
        const mr = clamp(Math.min(W, H) * 0.075, 36, 84);
        const mx = W * (small.matches ? 0.78 : 0.83) - par.x * 12;
        const my = lerp(H * 0.46, H * 0.19, ss(0.56, 0.95, p)) - par.y * 8;
        const pulse = reduced ? 1 : 0.92 + 0.08 * Math.sin(t * 0.8);
        g.globalCompositeOperation = "lighter";
        g.globalAlpha = k.moon * 0.75 * pulse;
        g.drawImage(sGlow.moon, mx - mr * 6, my - mr * 6, mr * 12, mr * 12);
        g.globalAlpha = k.moon * 0.5;
        g.drawImage(sGlow.moon, mx - mr * 2.6, my - mr * 2.6, mr * 5.2, mr * 5.2);
        g.globalCompositeOperation = "source-over";
        g.globalAlpha = k.moon;
        g.save();
        g.translate(mx, my); g.rotate(-0.35);
        g.drawImage(moon, -mr, -mr, mr * 2, mr * 2);
        g.restore();
        g.globalAlpha = 1;
      }

      // sun core (sits behind the skyline)
      if (k.sunVis > 0.01) {
        g.globalCompositeOperation = "lighter";
        g.globalAlpha = k.sunVis;
        const b1 = g.createRadialGradient(sunX, sunY, 0, sunX, sunY, R * 15);
        b1.addColorStop(0, rgba(tint, 0.62)); b1.addColorStop(0.06, rgba(tint, 0.42));
        b1.addColorStop(0.2, rgba(mix(tint, k.glow, 0.5), 0.16)); b1.addColorStop(1, rgba(k.glow, 0));
        g.fillStyle = b1; g.fillRect(sunX - R * 15, sunY - R * 15, R * 30, R * 30);
        g.globalCompositeOperation = "source-over";
        const core = g.createRadialGradient(sunX, sunY, 0, sunX, sunY, R * 1.15);
        core.addColorStop(0, "rgba(255,255,255,1)");
        core.addColorStop(0.55, rgba(mix([1, 1, 0.95], tint, 0.35), 1));
        core.addColorStop(0.88, rgba(tint, 1));
        core.addColorStop(1, rgba(tint, 0));
        g.fillStyle = core;
        g.beginPath(); g.arc(sunX, sunY, R * 1.15, 0, TAU); g.fill();
        g.globalAlpha = 1;
      }

      // city, far to near, with haze between the layers
      let a0 = 0, a1 = 0, tt = 0;
      if (p >= STATE_P[2]) { a0 = a1 = 2; }
      else if (p > STATE_P[0]) {
        if (p < STATE_P[1]) { a1 = 1; tt = (p - STATE_P[0]) / (STATE_P[1] - STATE_P[0]); }
        else { a0 = 1; a1 = 2; tt = (p - STATE_P[1]) / (STATE_P[2] - STATE_P[1]); }
      }
      for (let l = 0; l < layers.length; l++) {
        if (plate && l === 1) continue; // the photographed plate replaces the second drawn layer
        const geo = layers[l];
        const amp = LAYERS[l].amp * s;
        const lx = -amp - 30 - par.x * amp * 2;
        const ly = H + 24 - geo.bh - par.y * amp * 0.35;
        g.globalAlpha = 1;
        g.drawImage(geo.body[a0], lx, ly, geo.bw, geo.bh);
        if (a1 !== a0 && tt > 0.001) { g.globalAlpha = tt; g.drawImage(geo.body[a1], lx, ly, geo.bw, geo.bh); }
        g.globalAlpha = 1;
        // windows light up progressively
        if (k.win > 0.02) {
          g.globalCompositeOperation = "lighter";
          if (k.win >= 0.93) {
            if (!geo.all) {
              const m = canvasOf(geo.win[0].width, geo.win[0].height);
              const mg = ctx2(m);
              mg.globalCompositeOperation = "lighter";
              for (const w of geo.win) mg.drawImage(w, 0, 0);
              geo.all = m;
            }
            g.globalAlpha = 1;
            g.drawImage(geo.all, lx, ly, geo.bw, geo.bh);
          } else {
            for (let bk = 0; bk < 3; bk++) {
              const a = clamp((k.win - 0.04 - bk * 0.3) / 0.28);
              if (a <= 0) continue;
              g.globalAlpha = a;
              g.drawImage(geo.win[bk], lx, ly, geo.bw, geo.bh);
            }
          }
          // a few windows flicker like screens
          if (k.win > 0.3 && !reduced) {
            g.fillStyle = "rgb(150,200,255)";
            geo.flick.forEach((f, i) => {
              g.globalAlpha = k.win * clamp(0.3 + 0.7 * Math.sin(t * (2 + (i % 5)) + i * 3.1) * Math.sin(t * 0.7 + i), 0, 1);
              g.fillRect(lx + f.x, ly + f.y, f.w, f.h);
            });
          }
          g.globalAlpha = 1;
          g.globalCompositeOperation = "source-over";
        }
        // aviation lights
        if (k.win > 0.1) {
          g.globalCompositeOperation = "lighter";
          for (const L of geo.lights) {
            const ph = (t * 0.5 + L.ph) % 1;
            const on = reduced ? 1 : ph < 0.34 ? Math.sin((ph / 0.34) * Math.PI) : 0;
            if (on <= 0.02) continue;
            g.globalAlpha = on * ss(0.1, 0.4, k.win);
            const sz = (8 + l * 1.5) * s;
            g.drawImage(sGlow.red, lx + L.x - sz, ly + L.y - sz, sz * 2, sz * 2);
          }
          g.globalAlpha = 1;
          g.globalCompositeOperation = "source-over";
        }
        // atmospheric haze between depth layers
        if (l < 3) {
          const hz = g.createLinearGradient(0, H * (0.5 + l * 0.08), 0, H);
          hz.addColorStop(0, rgba(k.bot, 0));
          hz.addColorStop(1, rgba(k.bot, (0.34 - l * 0.09) * (1 - 0.5 * nightW)));
          g.fillStyle = hz; g.fillRect(0, H * 0.5, W, H * 0.5);
        }
        if (plate && l === 0) {
          const pa = 18 * s;
          const px = (plate.pw > W ? -(plate.pw - W) * 0.32 : (W - plate.pw) / 2) - par.x * pa * 2;
          const py = H + 8 - plate.ph - par.y * pa * 0.35;
          g.globalAlpha = 1;
          g.drawImage(plate.states[a0], px, py, plate.pw, plate.ph);
          if (a1 !== a0 && tt > 0.001) { g.globalAlpha = tt; g.drawImage(plate.states[a1], px, py, plate.pw, plate.ph); }
          if (k.win > 0.02) {
            g.globalCompositeOperation = "lighter";
            for (let bk = 0; bk < 3; bk++) {
              const a = clamp((k.win - 0.04 - bk * 0.3) / 0.28);
              if (a <= 0) continue;
              g.globalAlpha = a;
              g.drawImage(plate.win[bk], px, py, plate.pw, plate.ph);
            }
            g.globalCompositeOperation = "source-over";
          }
          g.globalAlpha = 1;
          const hz2 = g.createLinearGradient(0, py, 0, H);
          hz2.addColorStop(0, rgba(k.bot, 0));
          hz2.addColorStop(1, rgba(k.bot, 0.1 * (1 - 0.5 * nightW)));
          g.fillStyle = hz2; g.fillRect(0, py, W, H - py);
        }
      }
      // warm street glow at the base
      if (k.win > 0.05) {
        const sg = g.createLinearGradient(0, H * 0.86, 0, H);
        sg.addColorStop(0, "rgba(255,170,70,0)");
        sg.addColorStop(1, `rgba(255,170,70,${0.14 * k.win})`);
        g.fillStyle = sg; g.fillRect(0, H * 0.86, W, H * 0.14);
      }

      // sun bloom and god rays over the skyline
      if (k.sunVis > 0.01) {
        g.globalCompositeOperation = "lighter";
        const wk = low;
        const rot = reduced ? 0.3 : t * 0.025;
        const rs = R * 30;
        for (let i = 0; i < 2; i++) {
          const wt = i === 0 ? 1 - wk : wk;
          if (wt < 0.02) continue;
          g.globalAlpha = k.sunVis * wt * (0.34 + 0.3 * low) * (reduced ? 1 : 0.9 + 0.1 * Math.sin(t * 0.9));
          g.save(); g.translate(sunX, sunY); g.rotate(rot);
          g.drawImage(rays[i], -rs / 2, -rs / 2, rs, rs);
          g.rotate(-rot * 2.4 + 1);
          g.globalAlpha *= 0.8;
          g.drawImage(rays2[i], -rs * 0.42, -rs * 0.42, rs * 0.84, rs * 0.84);
          g.restore();
          g.globalAlpha = k.sunVis * wt * 0.55;
          g.drawImage(streak[i], sunX - W * 0.45, sunY - 14, W * 0.9, 28);
        }
        g.globalAlpha = k.sunVis * (0.5 + 0.4 * low);
        g.drawImage(sGlow.warm, sunX - R * 4, sunY - R * 4, R * 8, R * 8);
        g.globalAlpha = 1;
        g.globalCompositeOperation = "source-over";
      }

      // front clouds (and moon wisps)
      for (const c of cl) if (c.front) drawCloud(c, 0.55);

      // birds by day and at golden hour
      const birdA = dayW * 0.8 + duskW * 0.5 * (1 - ss(0.4, 0.58, p));
      if (birdA > 0.03 && !reduced) {
        g.lineCap = "round";
        for (const b of birds) {
          const x = (b.x + t * b.v) % (W + 80) - 40 - par.x * 18;
          const y = b.y + Math.sin(t * 0.6 + b.wob) * 12 - par.y * 8;
          const fl = Math.sin(t * 9 + b.ph) * 0.55;
          const sz = b.sz;
          g.strokeStyle = `rgba(20,24,40,${birdA})`;
          g.lineWidth = Math.max(1, sz * 0.18);
          g.beginPath();
          g.moveTo(x - sz, y - sz * (0.1 + fl));
          g.quadraticCurveTo(x - sz * 0.45, y - sz * (0.5 + fl * 0.7), x, y);
          g.quadraticCurveTo(x + sz * 0.45, y - sz * (0.5 + fl * 0.7), x + sz, y - sz * (0.1 + fl));
          g.stroke();
        }
      }

      // dust motes by day, embers at dusk, fireflies at night
      const nm = Math.floor(motes.length * quality);
      const mw = [dayW, duskW, nightW];
      const sprites = [sGlow.white, sGlow.ember, sGlow.fire];
      const pxp = pt.x, pyp = pt.y;
      g.globalCompositeOperation = "lighter";
      for (let i = 0; i < nm; i++) {
        const m = motes[i];
        let x: number, y: number;
        if (reduced) { x = m.x; y = m.y; } else {
          const dx = m.x - pxp, dy = m.y - pyp, d2 = dx * dx + dy * dy;
          const push = d2 < 22500 ? (1 - d2 / 22500) * 36 : 0;
          const d = Math.sqrt(d2) + 1;
          x = ((m.x + t * m.vx + Math.sin(t * 0.5 * m.sp + m.ph) * 20 + (dx / d) * push) % W + W) % W;
          y = ((m.y + t * m.vy * (0.4 + 1.2 * duskW) + Math.cos(t * 0.4 * m.sp + m.ph) * 14 + (dy / d) * push) % H + H) % H;
        }
        const blink = nightW > 0.3 ? 0.35 + 0.65 * Math.max(0, Math.sin(t * m.sp * 1.3 + m.ph)) : 1;
        for (let j = 0; j < 3; j++) {
          if (mw[j] < 0.02) continue;
          const sz = m.r * (j === 2 ? 11 : j === 1 ? 8 : 6) * s;
          g.globalAlpha = mw[j] * (j === 0 ? 0.38 : j === 1 ? 0.8 : 0.9) * (j === 2 ? blink : 1) * ss(0, 0.2, y / H) * 0.9;
          g.drawImage(sprites[j], x - sz / 2, y - sz / 2, sz, sz);
        }
      }
      g.globalAlpha = 1;
      g.globalCompositeOperation = "source-over";

      // shooting star
      if (!reduced) {
        if (nightW > 0.8 && !shoot && t > nextShoot) {
          const a = 0.35 + Math.random() * 0.3;
          shoot = { x: W * (0.3 + Math.random() * 0.6), y: H * (0.04 + Math.random() * 0.2), vx: -Math.cos(a) * 1000, vy: Math.sin(a) * 1000, t: 0, life: 0.75 };
        }
        if (shoot) {
          shoot.t += dt;
          const f = shoot.t / shoot.life;
          if (f >= 1) { shoot = null; nextShoot = t + 6 + Math.random() * 8; } else {
            const x = shoot.x + shoot.vx * shoot.t, y = shoot.y + shoot.vy * shoot.t;
            const len = 150;
            const nxv = shoot.vx / 1000, nyv = shoot.vy / 1000;
            const gr = g.createLinearGradient(x, y, x - nxv * len, y - nyv * len);
            gr.addColorStop(0, "rgba(255,255,255,0.95)"); gr.addColorStop(1, "rgba(160,190,255,0)");
            g.globalAlpha = Math.sin(f * Math.PI);
            g.strokeStyle = gr; g.lineWidth = 1.6; g.lineCap = "round";
            g.beginPath(); g.moveTo(x, y); g.lineTo(x - nxv * len, y - nyv * len); g.stroke();
            g.globalCompositeOperation = "lighter";
            g.drawImage(sGlow.white, x - 7, y - 7, 14, 14);
            g.globalCompositeOperation = "source-over";
            g.globalAlpha = 1;
          }
        }
      }

      // cursor-reactive lens flare along the sun -> pointer axis
      if (k.sunVis > 0.05 && quality > 0.9 && sunY < H * 0.92) {
        const tx = W / 2 + (pt.x - W / 2) * 0.55, ty = H / 2 + (pt.y - H / 2) * 0.55;
        const fade = k.sunVis * ss(0.04, 0.22, k.sunY) * (0.5 + 0.5 * (1 - low));
        const defs: [number, number, number][] = [[0.3, 46, 0], [0.5, 22, 1], [0.78, 60, 2], [1.05, 30, 3], [1.4, 84, 4], [1.8, 40, 5]];
        g.globalCompositeOperation = "lighter";
        for (const [f, sz, idx] of defs) {
          const x = sunX + (tx - sunX) * f, y = sunY + (ty - sunY) * f;
          const sc = sz * s * (0.9 + 0.2 * Math.sin(t * 0.7 + idx));
          g.globalAlpha = fade * (0.55 - f * 0.12);
          g.drawImage(ghosts[idx], x - sc, y - sc, sc * 2, sc * 2);
        }
        g.globalAlpha = 1;
        g.globalCompositeOperation = "source-over";
      }
      g.restore();
    };

    const loop = (now: number) => {
      raf = 0;
      if (document.hidden) { running = false; return; }
      draw(now);
      if (!reduced) raf = requestAnimationFrame(loop); else running = false;
    };
    let pending = 0;
    const kick = () => {
      if (reduced) {
        if (!pending) pending = requestAnimationFrame((n) => { pending = 0; draw(n); });
        return;
      }
      if (!running) { running = true; last = performance.now(); raf = requestAnimationFrame(loop); }
    };
    const onVis = () => !document.hidden && kick();
    const onMq = () => { reduced = mq.matches; kick(); };
    let rt = 0;
    const onResize = () => { clearTimeout(rt); rt = window.setTimeout(build, 150); };

    build();
    kick();
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("pointermove", kick, { passive: true });
    window.addEventListener("stage", kick);
    document.addEventListener("visibilitychange", onVis);
    mq.addEventListener("change", onMq);
    return () => {
      cancelAnimationFrame(raf); cancelAnimationFrame(pending); clearTimeout(rt); clearTimeout(pumping); clearTimeout(photoTimer); gen++;
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", kick);
      window.removeEventListener("pointermove", kick);
      window.removeEventListener("stage", kick);
      document.removeEventListener("visibilitychange", onVis);
      mq.removeEventListener("change", onMq);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[1] h-full w-full" />;
}
