"use client";
import { useEffect, useRef } from "react";

/** Film grain (a small noise tile, jittered in steps) and a vignette. Decorative only. */
export default function Film() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!;
    const img = g.createImageData(128, 128);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.random() * 255;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    ref.current!.style.backgroundImage = `url(${c.toDataURL("image/png")})`;
  }, []);
  return (
    <>
      <div ref={ref} aria-hidden="true" className="film-grain" />
      <div aria-hidden="true" className="film-vignette" />
    </>
  );
}
