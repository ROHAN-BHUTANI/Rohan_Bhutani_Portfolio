"use client";
import { useEffect, useRef } from "react";
import { initPointer, livePointer } from "@/lib/pointer";
import { useTheme, type Theme } from "./ThemeProvider";

type RGB = [number, number, number];
const PALETTE: Record<Theme, { ribbons: RGB[]; alpha: number }> = {
  dawn: { ribbons: [[255, 140, 110], [255, 190, 140], [190, 120, 220], [255, 120, 160], [255, 214, 170]], alpha: 0.3 },
  day: { ribbons: [[99, 102, 241], [56, 189, 248], [244, 114, 182], [167, 139, 250], [45, 212, 191]], alpha: 0.22 },
  night: { ribbons: [[79, 70, 229], [30, 64, 175], [91, 33, 182], [14, 116, 144], [67, 56, 202]], alpha: 0.32 },
};

/** Flowing silk ribbons on one canvas. Reacts to scroll and pointer; in night mode a warm torch pass lights them. */
export default function SilkBackground() {
  const ref = useRef<HTMLCanvasElement>(null);
  const { theme } = useTheme();
  const themeRef = useRef<Theme>(theme);
  const wake = useRef<() => void>(() => {});
  useEffect(() => {
    themeRef.current = theme;
    wake.current();
  }, [theme]);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    initPointer();
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = mq.matches;
    const N = 5;
    let w = 0, h = 0, dpr = 1, raf = 0, running = false;
    const cur = PALETTE[themeRef.current].ribbons.map((c) => [...c]) as RGB[];
    let curAlpha = PALETTE[themeRef.current].alpha;
    let torch = 0; // 0 day/dawn, 1 night, eased
    let sx = 0, sy = 0;
    const top = Array.from({ length: N }, () => new Float32Array(0));
    const bot = Array.from({ length: N }, () => new Float32Array(0));

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cols = Math.ceil(w / (w < 700 ? 20 : 14)) + 1;
      for (let i = 0; i < N; i++) {
        top[i] = new Float32Array(cols);
        bot[i] = new Float32Array(cols);
      }
      wake.current();
    };

    const frame = (now: number) => {
      const target = PALETTE[themeRef.current];
      let settling = false;
      const k = reduced ? 1 : 0.05;
      for (let i = 0; i < N; i++)
        for (let c = 0; c < 3; c++) {
          const d = target.ribbons[i][c] - cur[i][c];
          cur[i][c] += d * k;
          if (Math.abs(d) > 0.5) settling = true;
        }
      curAlpha += (target.alpha - curAlpha) * k;
      const tt = themeRef.current === "night" ? 1 : 0;
      torch += (tt - torch) * k;
      if (Math.abs(tt - torch) > 0.01) settling = true;

      const p = livePointer(now, !reduced);
      sx += (p.x - sx) * (reduced ? 1 : 0.12);
      sy += (p.y - sy) * (reduced ? 1 : 0.12);

      const t = reduced ? 2 : now * 0.00014;
      const scroll = window.scrollY;
      const cols = top[0].length;
      const step = w / (cols - 1);
      ctx.clearRect(0, 0, w, h);
      ctx.lineWidth = 1.2;

      for (let i = 0; i < N; i++) {
        const baseY = h * (0.14 + i * 0.19) - ((scroll * (0.04 + i * 0.02)) % (h * 0.4)) * 0.5;
        const amp = h * (0.07 + 0.015 * i);
        for (let c = 0; c < cols; c++) {
          const x = c * step;
          const nx = x / w;
          let y =
            baseY +
            Math.sin(nx * 3.1 + t * (1 + i * 0.17) + i * 1.9 + scroll * 0.0007) * amp +
            Math.sin(nx * 7.3 - t * 1.7 + i * 2.3) * amp * 0.3;
          if (!reduced) {
            const dx = x - sx;
            y += (sy - y) * 0.16 * Math.exp(-(dx * dx) / (2 * 200 * 200));
          }
          const th = h * 0.11 * (0.65 + 0.35 * Math.sin(nx * 2.3 + i + t * 1.3));
          top[i][c] = y;
          bot[i][c] = y + th;
        }
      }

      const trace = (i: number) => {
        ctx.beginPath();
        ctx.moveTo(0, top[i][0]);
        for (let c = 1; c < cols; c++) ctx.lineTo(c * step, top[i][c]);
        for (let c = cols - 1; c >= 0; c--) ctx.lineTo(c * step, bot[i][c]);
        ctx.closePath();
      };

      for (let i = 0; i < N; i++) {
        const [r, g, b] = cur[i].map(Math.round);
        const gr = ctx.createLinearGradient(0, 0, w, 0);
        gr.addColorStop(0, `rgba(${r},${g},${b},0)`);
        gr.addColorStop(0.5, `rgba(${r},${g},${b},${curAlpha})`);
        gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
        trace(i);
        ctx.fillStyle = gr;
        ctx.fill();
        // sheen along the fold
        ctx.beginPath();
        ctx.moveTo(0, top[i][0]);
        for (let c = 1; c < cols; c++) ctx.lineTo(c * step, top[i][c]);
        ctx.strokeStyle = `rgba(255,255,255,${0.1 + curAlpha * 0.35})`;
        ctx.stroke();
      }

      if (torch > 0.02) {
        // Torch pass: same ribbons, warm, only near the light.
        const R = Math.max(220, Math.min(w, h) * 0.34);
        const tg = ctx.createRadialGradient(sx, sy, 0, sx, sy, R);
        tg.addColorStop(0, `rgba(255,200,120,${0.55 * torch})`);
        tg.addColorStop(0.5, `rgba(255,150,80,${0.22 * torch})`);
        tg.addColorStop(1, "rgba(255,150,80,0)");
        for (let i = 0; i < N; i++) {
          trace(i);
          ctx.fillStyle = tg;
          ctx.fill();
        }
      }
      return settling;
    };

    const loop = (now: number) => {
      raf = 0;
      if (document.hidden) {
        running = false;
        return;
      }
      const settling = frame(now);
      if (!reduced || settling) raf = requestAnimationFrame(loop);
      else running = false;
    };
    const start = () => {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };
    wake.current = start;

    const onVis = () => !document.hidden && start();
    const onMq = () => {
      reduced = mq.matches;
      start();
    };
    const onMove = () => reduced && themeRef.current === "night" && start();

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", start, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("visibilitychange", onVis);
    mq.addEventListener("change", onMq);
    start();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", start);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVis);
      mq.removeEventListener("change", onMq);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0" />;
}
