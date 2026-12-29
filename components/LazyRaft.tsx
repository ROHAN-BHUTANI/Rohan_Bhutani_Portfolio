"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const RaftScene = dynamic(() => import("./RaftScene"), { ssr: false, loading: () => <div className="card h-[220px] sm:h-[260px]" /> });

/** Mounts the three.js scene only when it is near the viewport. */
export default function LazyRaft() {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setNear(true), io.disconnect()), { rootMargin: "400px" });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  return <div ref={ref}>{near ? <RaftScene /> : <div className="card h-[220px] sm:h-[260px]" />}</div>;
}
