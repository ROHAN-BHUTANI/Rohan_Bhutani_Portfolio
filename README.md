# Rohan Bhutani | Portfolio

Backend engineering intern | B.Tech CSE 2027. Backend systems, data and applied ML.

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

## The living backdrop (v4)

`components/Scene.tsx` draws a procedural 2D canvas over the WebGL silk: sun (core, bloom, rotating god rays, cursor-reactive lens flare), moon, stars, clouds, a four-layer parallax city with progressively lit windows and blinking aviation lights, birds, dust / embers / fireflies and shooting stars. `components/Film.tsx` adds film grain and a vignette.

**Asset sources:** there are no images and no third-party assets. The moon texture is generated at runtime (`moonSprite`): value-noise highlands, approximate near-side maria positions, 90 procedural craters and two ray craters, limb darkening and a soft terminator. Buildings, clouds, rays and flare sprites are also generated from a seeded RNG. Scene work is split into small timed jobs after load, pauses when the tab is hidden, sheds particles on slow frames, uses fewer particles on small screens, and draws a single static frame with `prefers-reduced-motion`.

## Photo credits and licences (v4 photo plate)

| Asset | Source | Licence |
|---|---|---|
| Skyline plate (`public/photos/skyline-*.avif/.webp`) | "Toronto skyline with CN Tower at dusk" by Chris DeSort, https://unsplash.com/photos/5p4tOSNxPBU (photo id `photo-1599457562415-2f3b4d182ab5`) | Unsplash License (free to use, no attribution required; credited in the footer anyway) |
| Moon (`public/photos/moon-256.webp`) | NASA/GSFC/Arizona State University, Lunar Reconnaissance Orbiter Camera full-Moon photomosaic, https://science.nasa.gov/svs/moon-mosaic/ (SVS 5001, file `moon_mosaic_print.jpg`) | NASA imagery, public domain (NASA media usage guidelines) |

`scripts/prepare-photos.mjs` turns the originals into the web assets: it cuts the sky out of the skyline (column scan, birds dropped), keeps the facade detail as a grayscale map with an alpha silhouette, and crops, blurs (tile seams) and normalises the moon mosaic. The browser grades the plate per time of day (tint, rim light, haze, lit-window layer, parallax) and warms the moon. If either image fails to load, the drawn city and moon take over. Asset sizes: skyline 1600w AVIF 41 KB / WebP 82 KB, 900w AVIF 16 KB / WebP 29 KB; moon 3 KB. Images load after first paint (not render-blocking).
