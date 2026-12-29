# Rohan Bhutani | Portfolio

Next.js 14, TypeScript, Tailwind CSS 3, Framer Motion.

- **Day / dawn / night themes**: crossfaded skies, sun and moon, chosen by time of day on first visit and saved after a manual choice.
- **Silk background**: canvas ribbons that react to scroll and pointer (`components/SilkBackground.tsx`).
- **Night torch**: the cursor lights the backdrop; text sits above the dimming layer so contrast holds. On touch or when idle the light drifts.
- **Illustrated guide** (`components/Avatar.tsx`): original SVG character whose eyes follow the pointer.
- Section slide-ins, scroll progress bar, count-up stats. `prefers-reduced-motion` turns off animation, drift and reveals.
- All content is in `lib/content.ts` and comes from the master resume.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build
```
