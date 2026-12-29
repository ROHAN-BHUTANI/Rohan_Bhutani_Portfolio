// Generates public/audio/intro.mp3 once, offline, with ElevenLabs text-to-speech.
// Usage:  node scripts/generate-intro-voice.mjs
// The key is read from ELEVENLABS_API_KEY (environment) or from .env.local (gitignored). Never commit it.
// Optional: ELEVENLABS_VOICE_ID (default: Adam, a calm premade male voice available on the free tier).
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function fromEnvLocal(name) {
  const f = resolve(root, ".env.local");
  if (!existsSync(f)) return undefined;
  for (const line of readFileSync(f, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && m[1] === name) return m[2].replace(/^["']|["']$/g, "");
  }
}

const key = process.env.ELEVENLABS_API_KEY || fromEnvLocal("ELEVENLABS_API_KEY");
if (!key) {
  console.error("ELEVENLABS_API_KEY is not set. Put it in .env.local (ELEVENLABS_API_KEY=...) or export it, then rerun.");
  process.exit(1);
}
const voice = process.env.ELEVENLABS_VOICE_ID || fromEnvLocal("ELEVENLABS_VOICE_ID") || "pNInz6obpgDQGGaFBuDM";

// The script text lives in lib/content.ts (VOICE_SCRIPT); read it so audio and captions never drift apart.
const src = readFileSync(resolve(root, "lib/content.ts"), "utf8");
const block = src.slice(src.indexOf("export const VOICE_SCRIPT"));
const lines = [...block.slice(0, block.indexOf("];")).matchAll(/^\s*"(.+)",\s*$/gm)].map((m) => m[1].replace(/\\"/g, '"'));
if (!lines.length) throw new Error("Could not read VOICE_SCRIPT from lib/content.ts");
const text = lines.join(" ");

const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=mp3_44100_128`, {
  method: "POST",
  headers: { "xi-api-key": key, "Content-Type": "application/json", Accept: "audio/mpeg" },
  body: JSON.stringify({ text, model_id: "eleven_multilingual_v2", voice_settings: { stability: 0.55, similarity_boost: 0.75, style: 0.15 } }),
});
if (!res.ok) {
  console.error(`ElevenLabs returned ${res.status}: ${(await res.text()).slice(0, 300)}`);
  process.exit(1);
}
const out = resolve(root, "public/audio/intro.mp3");
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, Buffer.from(await res.arrayBuffer()));
console.log(`Wrote ${out} (${text.length} characters sent). Review it, then commit public/audio/intro.mp3.`);
