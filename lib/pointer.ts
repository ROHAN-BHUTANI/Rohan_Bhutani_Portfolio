// Shared pointer position so the silk, torch and avatar read one source.
// When the user has not moved for a while (or on touch), it drifts gently.
export const pointer = { x: 0, y: 0, lastMove: 0, ready: false };

let inited = false;
export function initPointer() {
  if (inited || typeof window === "undefined") return;
  inited = true;
  pointer.x = window.innerWidth * 0.62;
  pointer.y = window.innerHeight * 0.4;
  const set = (x: number, y: number) => {
    pointer.x = x;
    pointer.y = y;
    pointer.lastMove = performance.now();
    pointer.ready = true;
  };
  window.addEventListener("pointermove", (e) => set(e.clientX, e.clientY), { passive: true });
  window.addEventListener(
    "touchmove",
    (e) => {
      const t = e.touches[0];
      if (t) set(t.clientX, t.clientY);
    },
    { passive: true },
  );
}

/** Position to use now: the real pointer, or an idle drift if nothing moved for 3.5 s. */
export function livePointer(now: number, allowDrift: boolean) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  if (allowDrift && (!pointer.ready || now - pointer.lastMove > 3500)) {
    return {
      x: w * (0.5 + 0.32 * Math.sin(now * 0.00031)),
      y: h * (0.45 + 0.28 * Math.sin(now * 0.00047 + 1.3)),
    };
  }
  return { x: pointer.x, y: pointer.y };
}
