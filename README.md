# Rohan Bhutani | Portfolio

Next.js 16, React 19, TypeScript, Tailwind CSS v4, Framer Motion, three.js.

## The idea
The whole page is layered silk. A dark silk curtain covers the title card; pull it down (drag, scroll, swipe or press Enter) to enter.
Scrolling then plays one continuous day: morning, golden hour, sunset, dusk, night, with the sky, light, shadows and silk tint all driven by scroll progress.

- `components/Stage.tsx`: fixed WebGL canvas (original GLSL: three silk layers, sky, sun, moon, stars, city windows, curtain). Falls back to a CSS gradient.
- `lib/timeOfDay.ts`: the scroll-to-sky keyframes and the clock shown in the nav.
- `components/Curtain.tsx`: title card, drag handle, scroll lock, inert content while closed.
- `components/Projects.tsx`, `BenchChart.tsx`, `SkillGraph.tsx`, `RaftScene.tsx` (lazy three.js).
- All content lives in `lib/content.ts` and comes from the master resume.
- Reduced motion: no animation, static shader frame that still follows scroll, instant curtain.

## Run
```bash
npm install
npm run dev      # http://localhost:3000
npm run lint && npx tsc --noEmit && npm run build
```

## Voice intro (ElevenLabs, generated once, offline)
The audio is a pre-generated file, never autoplayed, with captions beside it.
1. Create a free ElevenLabs account and copy your API key.
2. Create `.env.local` (gitignored) containing `ELEVENLABS_API_KEY=your_key`. Optional: `ELEVENLABS_VOICE_ID=...`.
3. `node scripts/generate-intro-voice.mjs` writes `public/audio/intro.mp3` from `VOICE_SCRIPT` in `lib/content.ts`.
4. Listen to it, then commit `public/audio/intro.mp3`. The player appears automatically on the next build.
