"use client";
import { useEffect, useRef, useState } from "react";
import type * as THREE from "three";

const GOLD = 0xffb86b, BLUE = 0x8ea2ff, RED = 0xff5d5d;

/** Three.js illustration of a 3-node Raft cluster: heartbeats, a leader kill and a re-election. Not live data. */
export default function RaftScene() {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<{ kill: () => void; heal: () => void } | null>(null);
  const [status, setStatus] = useState("Leader: node 1. Heartbeats flowing to both followers.");
  const [ok, setOk] = useState(true);

  useEffect(() => {
    let disposed = false;
    let cleanup = () => {};
    const el = host.current!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    (async () => {
      const T = await import("three");
      if (disposed) return;
      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
      } catch {
        setOk(false);
        return;
      }
      const small = window.innerWidth < 768;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1 : 1.75));
      el.appendChild(renderer.domElement);
      const scene = new T.Scene();
      const cam = new T.PerspectiveCamera(42, 1, 0.1, 50);
      cam.position.set(0, 1.2, 7);
      scene.add(new T.AmbientLight(0xffffff, 0.7));
      const key = new T.PointLight(0xffffff, 60, 30);
      key.position.set(4, 5, 6);
      scene.add(key);

      const pos = [new T.Vector3(0, 1.5, 0), new T.Vector3(-2.4, -1.1, 0.4), new T.Vector3(2.4, -1.1, -0.4)];
      const mats = pos.map(() => new T.MeshStandardMaterial({ color: BLUE, emissive: BLUE, emissiveIntensity: 0.5, roughness: 0.3, flatShading: true }));
      const meshes = pos.map((p, i) => {
        const m = new T.Mesh(new T.IcosahedronGeometry(0.62, 1), mats[i]);
        m.position.copy(p);
        scene.add(m);
        return m;
      });
      const lineMat = new T.LineBasicMaterial({ color: 0x8892c8, transparent: true, opacity: 0.5 });
      [[0, 1], [0, 2], [1, 2]].forEach(([a, b]) => scene.add(new T.Line(new T.BufferGeometry().setFromPoints([pos[a], pos[b]]), lineMat)));

      const pm = new T.MeshBasicMaterial({ color: GOLD });
      const pkts = Array.from({ length: 6 }, () => {
        const m = new T.Mesh(new T.SphereGeometry(0.07, 8, 8), pm);
        scene.add(m);
        return m;
      });

      let leader = 0, dead = -1, electing = 0;
      const paint = () => {
        mats.forEach((m, i) => {
          const c = i === dead ? RED : i === leader ? GOLD : BLUE;
          m.color.setHex(c); m.emissive.setHex(c); m.emissiveIntensity = i === dead ? 0.15 : i === leader ? 0.9 : 0.5;
        });
      };
      paint();
      api.current = {
        kill: () => {
          if (dead >= 0) return;
          dead = leader; electing = performance.now() + 1100;
          paint();
          setStatus("Leader killed. Followers time out and hold an election...");
          setTimeout(() => {
            if (dead < 0) return;
            leader = dead === 1 ? 2 : 1;
            paint();
            setStatus(`New leader: node ${leader + 1}. Writes that were acknowledged are still on the surviving replicas.`);
          }, 1100);
        },
        heal: () => {
          dead = -1; electing = 0; paint();
          setStatus(`Node restarted and rejoined as a follower. Leader: node ${leader + 1}.`);
        },
      };

      const resize = () => {
        const w = el.clientWidth, h = el.clientHeight;
        renderer.setSize(w, h);
        cam.aspect = w / h;
        cam.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(el);
      let mx = 0, my = 0;
      const onMove = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        mx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        my = ((e.clientY - r.top) / r.height - 0.5) * 2;
      };
      el.addEventListener("pointermove", onMove);

      let raf = 0, visible = true;
      const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !reduced) loop(performance.now()); });
      io.observe(el);
      const loop = (now: number) => {
        cancelAnimationFrame(raf);
        if (disposed || !visible) return;
        const t = now / 1000;
        meshes.forEach((m, i) => { m.rotation.y = t * 0.4 + i; m.rotation.x = t * 0.2; m.scale.setScalar(i === leader && dead < 0 ? 1 + Math.sin(t * 4) * 0.05 : 1); });
        // replication packets travel from the leader to the other nodes
        const targets = [0, 1, 2].filter((i) => i !== leader && i !== dead);
        pkts.forEach((m, i) => {
          const tgt = targets[i % Math.max(1, targets.length)];
          const live = dead !== leader && tgt !== undefined && now > electing;
          m.visible = live;
          if (live) m.position.lerpVectors(pos[leader], pos[tgt], ((t * 0.6 + i / pkts.length) % 1));
        });
        cam.position.x += (mx * 1.2 - cam.position.x) * 0.04;
        cam.position.y += (1.2 - my * 0.8 - cam.position.y) * 0.04;
        cam.lookAt(0, 0.1, 0);
        renderer.render(scene, cam);
        if (!reduced) raf = requestAnimationFrame(loop);
      };
      loop(performance.now());
      if (reduced) { pkts.forEach((m, i) => { m.position.lerpVectors(pos[0], pos[1 + (i % 2)], 0.3 + (i % 3) * 0.2); m.visible = true; }); renderer.render(scene, cam); }

      cleanup = () => {
        cancelAnimationFrame(raf);
        ro.disconnect(); io.disconnect();
        el.removeEventListener("pointermove", onMove);
        scene.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose?.(); });
        mats.forEach((m) => m.dispose());
        renderer.dispose();
        renderer.domElement.remove();
      };
    })();
    return () => { disposed = true; cleanup(); };
  }, []);

  return (
    <div className="card overflow-hidden">
      <div ref={host} className="h-[220px] w-full sm:h-[260px]" role="img" aria-label="3D illustration of a three node Raft cluster with a leader sending heartbeats to two followers" />
      {!ok && <p className="p-6 text-muted">3D is not available on this device. The diagram above describes the same cluster.</p>}
      <div className="flex flex-wrap items-center gap-3 border-t border-line/15 p-4">
        <button type="button" className="btn btn-primary !py-2 text-sm" onClick={() => api.current?.kill()}>Kill the leader</button>
        <button type="button" className="btn btn-ghost !py-2 text-sm" onClick={() => api.current?.heal()}>Restart the node</button>
        <p role="status" aria-live="polite" className="min-w-0 flex-1 text-sm text-muted">{status}</p>
      </div>
      <p className="px-4 pb-4 text-xs text-muted">Illustration of the idea tested by the fault-injection suite. Not live data. Drawn with three.js.</p>
    </div>
  );
}
