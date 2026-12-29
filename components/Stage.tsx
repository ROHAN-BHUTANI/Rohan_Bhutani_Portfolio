"use client";
import { useEffect, useRef, useState } from "react";
import { initPointer, pointer } from "@/lib/pointer";
import { stage } from "@/lib/stage";
import { css, sample, scrollProgress, TONE_FLIP } from "@/lib/timeOfDay";

const VERT = `attribute vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }`;

// Layered silk: three cloth layers shaded with a height-field normal, a diffuse term and a
// sheen highlight. The light follows the sun by day and the city glow at night.
// Written from scratch for this site (no third-party shader code).
const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse; uniform float uMouseV;
uniform float uCurtain; uniform float uLayers;
uniform vec3 uTop, uBot, uGlow, uA, uB, uLight; uniform vec3 uSun;
uniform float uStars, uWin, uMoon;

float hash(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }

float height(vec2 p, float t, float s){
  vec2 q = p + 0.35*vec2(sin(p.y*1.7+t*0.31+s), cos(p.x*1.3-t*0.27+s*1.7));
  float h = sin(q.x*2.3 + q.y*1.1 + t*0.4 + s)*0.5;
  h += sin(q.x*4.1 - q.y*2.7 - t*0.55 + s*2.0)*0.25;
  h += sin(q.y*6.3 + q.x*1.9 + t*0.7 + s*3.0)*0.12;
  return h;
}

// returns rgb in .rgb and coverage in .a
vec4 cloth(vec2 uv, vec2 asp, float t, float seed, float scale, vec3 ca, vec3 cb, vec3 glow, float sheen, float bump){
  vec2 p = uv*asp*scale + vec2(seed*0.7, 0.0);
  vec2 d = (uv-uMouse)*asp; float r = length(d);
  float rip = sin(r*26.0 - uTime*4.0) * exp(-r*4.0) * uMouseV;
  p += normalize(d+1e-5)*rip*0.16 - d*exp(-r*3.0)*0.3*uMouseV;
  float e = 0.012;
  float h = height(p,t,seed);
  float hx = height(p+vec2(e,0.),t,seed), hy = height(p+vec2(0.,e),t,seed);
  vec3 n = normalize(vec3((h-hx)/e*bump, (h-hy)/e*bump, 1.0));
  // colour drifts with the cursor so the cloth never looks static
  vec3 sh = vec3(uMouse.x, uMouse.y, 1.0-uMouse.x);
  cb = mix(cb, cb*(0.65+0.7*sh), 0.4);
  ca = mix(ca, ca*(0.8+0.5*sh.zxy), 0.3);
  vec3 L = normalize(uLight);
  float diff = clamp(dot(n,L)*0.5+0.5, 0.0, 1.0);
  float spec = pow(max(dot(n, normalize(L+vec3(0.,0.,1.))), 0.0), 60.0);
  vec3 c = mix(ca, cb, diff) + glow*spec*sheen;
  float a = smoothstep(-0.55, 0.45, h);
  return vec4(c, a);
}

void main(){
  vec2 uv = gl_FragCoord.xy/uRes; vec2 asp = vec2(uRes.x/uRes.y, 1.0);
  float t = uTime;
  vec3 col = mix(uBot, uTop, smoothstep(0.0, 1.0, uv.y));

  // sun, moon, stars
  float sd = length((uv-uSun.xy)*asp);
  col += uGlow*exp(-sd*6.0)*0.4*uSun.z;
  col = mix(col, mix(uGlow, vec3(1.0,0.82,0.4), 0.6), smoothstep(0.055,0.048,sd)*uSun.z);
  float md = length((uv-vec2(0.84,0.8))*asp);
  col = mix(col, vec3(0.93,0.94,1.0), smoothstep(0.035,0.03,md)*uMoon);
  col += vec3(0.5,0.55,0.9)*exp(-md*9.0)*0.35*uMoon;
  vec2 g = uv*asp*vec2(70.0); vec2 id = floor(g); vec2 f = fract(g)-0.5;
  float sh = hash(id);
  float star = step(0.985, sh)*smoothstep(0.22,0.0,length(f))*(0.6+0.4*sin(uTime*2.0+sh*60.0));
  col += vec3(star)*uStars*smoothstep(0.15,0.6,uv.y);

  // city skyline with lit windows
  float cx = uv.x*asp.x*13.0; float cid = floor(cx);
  float bh = 0.03 + 0.08*hash(vec2(cid,3.0)) + 0.04*hash(vec2(cid*0.5,9.0));
  if (uv.y < bh) {
    vec3 body = mix(uBot*0.9, vec3(0.02,0.03,0.07), 0.2 + 0.62*uWin);
    vec2 w = vec2(uv.x*asp.x*52.0, uv.y*46.0);
    float lit = step(0.62, hash(floor(w)+cid)) * step(0.28, fract(w.x)) * step(fract(w.x), 0.72) * step(0.3, fract(w.y)) * step(fract(w.y), 0.7);
    col = body + vec3(1.0,0.78,0.45)*lit*uWin*0.9;
  }

  // layered cloth over the scene
  vec4 c1 = cloth(uv, asp, t*0.9, 1.0, 1.0, uA*0.9, uB, uGlow, 0.9, 0.09);
  col = mix(col, c1.rgb, c1.a*0.5);
  vec4 c2 = cloth(uv, asp, t*1.15, 3.7, 1.6, uA, uB*0.9, uGlow, 0.8, 0.1);
  col = mix(col, c2.rgb, c2.a*0.38);
  if (uLayers > 2.5) {
    vec4 c3 = cloth(uv, asp, t*1.4, 6.1, 2.4, uA*1.1, uB, uGlow, 1.1, 0.11);
    col = mix(col, c3.rgb, c3.a*0.3);
  }

  // the curtain: a dark, heavy silk sheet whose top edge slides down the screen
  if (uCurtain < 0.999) {
    float edge = 0.94 - uCurtain*1.04 + 0.022*sin(uv.x*asp.x*7.0 + t*1.2) + 0.012*sin(uv.x*asp.x*17.0 - t*1.7);
    vec2 d = (uv-uMouse)*asp; float r = length(d);
    edge += 0.03*sin(r*20.0 - uTime*4.0)*exp(-r*4.0)*uMouseV;
    float below = edge - uv.y;               // >0 inside the sheet
    if (below > 0.0) {
      vec4 s1 = cloth(uv, asp, t*0.7, 11.0, 1.2, vec3(0.05,0.04,0.12), vec3(0.28,0.2,0.46), vec3(1.0,0.86,0.6), 1.7, 0.3);
      vec4 s2 = cloth(uv, asp, t*0.9, 14.0, 2.6, vec3(0.04,0.03,0.1), vec3(0.2,0.14,0.36), vec3(1.0,0.82,0.55), 1.2, 0.34);
      vec3 sheet = mix(s1.rgb, s2.rgb, 0.45);
      sheet *= 0.5 + 0.2*smoothstep(0.0,0.6,uv.y);
      sheet += vec3(1.0,0.85,0.6)*0.5*exp(-below*60.0);   // lit fold along the edge
      col = sheet;
    } else {
      col *= 1.0 - 0.45*exp(below*16.0);        // shadow the sheet casts upward
    }
  }
  gl_FragColor = vec4(col, 1.0);
}`;

/** Fixed full-screen WebGL canvas: silk + scroll-driven sky. Falls back to a CSS gradient. */
export default function Stage() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [gl, setGl] = useState(true);

  useEffect(() => {
    initPointer();
    const root = document.documentElement;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const small = window.matchMedia("(max-width: 767px)");
    const canvas = ref.current!;
    const ctx = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance" });

    let ps = scrollProgress();
    const applyCss = (k: ReturnType<typeof sample>) => {
      root.style.setProperty("--sky-top", css(k.top));
      root.style.setProperty("--sky-bot", css(k.bot));
      root.dataset.tone = ps > TONE_FLIP ? "dark" : "light";
      root.style.setProperty("--rim", `${Math.round(k.glow[0] * 255)} ${Math.round(k.glow[1] * 255)} ${Math.round(k.glow[2] * 255)}`);
      root.style.setProperty("--night", k.win.toFixed(3));
    };
    applyCss(sample(ps));

    if (!ctx) {
      // No WebGL: keep the CSS sky in step with scroll.
      const onScroll = () => {
        ps = scrollProgress();
        applyCss(sample(ps));
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      setTimeout(() => setGl(false), 0);
      return () => window.removeEventListener("scroll", onScroll);
    }

    const sh = (type: number, src: string) => {
      const s = ctx.createShader(type)!;
      ctx.shaderSource(s, src);
      ctx.compileShader(s);
      return s;
    };
    const prog = ctx.createProgram()!;
    ctx.attachShader(prog, sh(ctx.VERTEX_SHADER, VERT));
    ctx.attachShader(prog, sh(ctx.FRAGMENT_SHADER, FRAG));
    ctx.linkProgram(prog);
    if (!ctx.getProgramParameter(prog, ctx.LINK_STATUS)) {
      setTimeout(() => setGl(false), 0);
      return;
    }
    ctx.useProgram(prog);
    const buf = ctx.createBuffer();
    ctx.bindBuffer(ctx.ARRAY_BUFFER, buf);
    ctx.bufferData(ctx.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), ctx.STATIC_DRAW);
    const loc = ctx.getAttribLocation(prog, "a");
    ctx.enableVertexAttribArray(loc);
    ctx.vertexAttribPointer(loc, 2, ctx.FLOAT, false, 0, 0);
    const U = (n: string) => ctx.getUniformLocation(prog, n);
    const u = {
      res: U("uRes"), time: U("uTime"), mouse: U("uMouse"), mv: U("uMouseV"), curtain: U("uCurtain"), layers: U("uLayers"),
      top: U("uTop"), bot: U("uBot"), glow: U("uGlow"), a: U("uA"), b: U("uB"), light: U("uLight"), sun: U("uSun"),
      stars: U("uStars"), win: U("uWin"), moon: U("uMoon"),
    };

    let raf = 0, running = false, reduced = mq.matches;
    let mx = 0.6, my = 0.5, mv = 0, last = performance.now(), lpx = 0, lpy = 0;

    const resize = () => {
      const scale = small.matches ? 0.6 : 1;
      canvas.width = Math.max(2, Math.round(window.innerWidth * scale));
      canvas.height = Math.max(2, Math.round(window.innerHeight * scale));
      ctx.viewport(0, 0, canvas.width, canvas.height);
      draw(performance.now());
    };

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const target = scrollProgress();
      ps += (target - ps) * (reduced ? 1 : Math.min(1, dt * 5));
      const k = sample(ps);
      applyCss(k);
      // pointer -> uv (y up), with a velocity measure that drives the ripple
      const px = pointer.ready ? pointer.x : window.innerWidth * 0.62;
      const py = pointer.ready ? pointer.y : window.innerHeight * 0.4;
      const sp = Math.hypot(px - lpx, py - lpy);
      lpx = px; lpy = py;
      mv += (Math.min(1, sp / 30) - mv) * 0.15;
      mv *= 0.97;
      mx += (px / window.innerWidth - mx) * 0.2;
      my += ((1 - py / window.innerHeight) - my) * 0.2;
      ctx.uniform2f(u.res, canvas.width, canvas.height);
      ctx.uniform1f(u.time, reduced ? 3.0 : now * 0.001);
      ctx.uniform2f(u.mouse, mx, my);
      ctx.uniform1f(u.mv, reduced ? 0 : mv);
      ctx.uniform1f(u.curtain, stage.open ? 1 : stage.curtain);
      ctx.uniform1f(u.layers, small.matches ? 2 : 3);
      ctx.uniform3fv(u.top, k.top); ctx.uniform3fv(u.bot, k.bot); ctx.uniform3fv(u.glow, k.glow);
      ctx.uniform3fv(u.a, k.a); ctx.uniform3fv(u.b, k.b); ctx.uniform3fv(u.light, k.light);
      ctx.uniform3f(u.sun, k.sunX, k.sunY, k.sunVis);
      ctx.uniform1f(u.stars, k.stars); ctx.uniform1f(u.win, k.win); ctx.uniform1f(u.moon, k.moon);
      ctx.drawArrays(ctx.TRIANGLES, 0, 3);
    };

    const loop = (now: number) => {
      raf = 0;
      if (document.hidden) { running = false; return; }
      draw(now);
      if (!reduced) raf = requestAnimationFrame(loop); else running = false;
    };
    const kick = () => {
      if (reduced) { requestAnimationFrame(draw); return; }
      if (!running) { running = true; raf = requestAnimationFrame(loop); }
    };
    const onVis = () => !document.hidden && kick();
    const onMq = () => { reduced = mq.matches; kick(); };

    resize();
    kick();
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("pointermove", kick, { passive: true });
    window.addEventListener("stage", kick);
    document.addEventListener("visibilitychange", onVis);
    mq.addEventListener("change", onMq);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", kick);
      window.removeEventListener("pointermove", kick);
      window.removeEventListener("stage", kick);
      document.removeEventListener("visibilitychange", onVis);
      mq.removeEventListener("change", onMq);
    };
  }, []);

  return (
    <>
      <div aria-hidden="true" className="fixed inset-0 z-0" style={{ background: "linear-gradient(var(--sky-top, #6fa8e8), var(--sky-bot, #e6f0fa))" }} />
      {gl && <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 h-full w-full" />}
      {!gl && <canvas ref={ref} aria-hidden="true" className="hidden" />}
    </>
  );
}
