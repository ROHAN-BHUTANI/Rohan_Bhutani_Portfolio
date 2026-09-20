# Rohan Bhutani — Portfolio

Next.js 14 + TypeScript + Tailwind CSS + React Three Fiber + Framer Motion.

## What's new in this version

- **3D modular avatar** (`components/ModularAvatar.tsx`): an abstract,
  faceted geometric form built from Three.js primitives (icosahedron core +
  orbiting modular blocks), not a literal photo/likeness — animated
  continuously with `@react-three/fiber`.
- **Voice intro** (`components/IntroVoice.tsx`): a "▶ Hear the intro" button
  that speaks your summary aloud using the browser's built-in
  `speechSynthesis` API. No external TTS service, no API key needed.
- **Apple-style scroll motion**: sections fade/slide into view on scroll via
  Framer Motion (`components/Section.tsx`), on a dark "ink" palette matching
  your existing site.
- All written content (experience, projects, skills, certifications,
  writing) is pulled only from verified facts — nothing invented.

## Run it locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Push to your existing GitHub repo

From inside this folder:

```bash
git init
git remote add origin https://github.com/ROHAN-BHUTANI/Rohan_Bhutani_Portfolio.git
git add -A
git commit -m "Redesign: 3D modular avatar, voice intro, Apple-style motion"
git branch -M main
git push -f origin main
```

(`-f` overwrites the old version in the repo — drop it if you'd rather merge
manually or push to a new branch first.)

## Deploy

If the repo is already connected to Vercel, pushing to `main` will
redeploy it automatically. Otherwise: import the repo at vercel.com/new.

## Notes / things to double check

- The voice intro is text you can freely edit in `IntroVoice.tsx` — it's
  read as plain text via the browser's speech engine, so no audio file
  needs to be generated or hosted.
- Contact section intentionally omits your phone number for a public page;
  add it back in `app/page.tsx` if you want it visible.
- Colors/palette live in `tailwind.config.ts` under the `ink` and `accent`
  keys if you want to adjust the look.
