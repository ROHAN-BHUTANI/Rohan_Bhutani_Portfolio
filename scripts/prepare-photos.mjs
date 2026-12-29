// Turns two free-licence source photos into the web assets used by components/Scene.tsx.
//   node scripts/prepare-photos.mjs <toronto.jpg> <moon_mosaic_print.jpg>
// Skyline: Chris DeSort, Unsplash (Unsplash License). Moon: NASA/GSFC/ASU LRO full-Moon mosaic (public domain).
import sharp from "sharp";

const [, , skylineSrc, moonSrc] = process.argv;

// ---- skyline: crop the band, cut the sky out, keep facade detail as grayscale ----
const Y0 = 540, Y1 = 1198;
const band = sharp(skylineSrc).extract({ left: 0, top: Y0, width: 2400, height: Y1 - Y0 });
const { data, info } = await band.raw().toBuffer({ resolveWithObject: true });
const { width: w, height: h, channels: c } = info;
const lum = new Float32Array(w * h);
for (let i = 0; i < w * h; i++) lum[i] = (0.2126 * data[i * c] + 0.7152 * data[i * c + 1] + 0.0722 * data[i * c + 2]) / 255;
// Sky is a smooth gradient, buildings are darker than the sky just above them. Scan each column from the top
// of the full photo, track the sky value, and take the first drop that stays dark for a run of rows
// (a bird is thin, so it fails the run test and is skipped). Everything below that skyline is "solid".
const full = sharp(skylineSrc).raw();
const F = await full.toBuffer({ resolveWithObject: true });
const fw = F.info.width, fc = F.info.channels;
const fl = (x, y) => (0.2126 * F.data[(y * fw + x) * fc] + 0.7152 * F.data[(y * fw + x) * fc + 1] + 0.0722 * F.data[(y * fw + x) * fc + 2]) / 255;
const T = Number(process.env.T || 0.72), RUN = 38;
const top = new Int32Array(w);
for (let x = 0; x < w; x++) {
  let t = h; // default: nothing found
  let avg = fl(x, 20);
  for (let y = 21; y < Y1 - 5; y++) {
    const v = (fl(x, y) + fl(Math.min(w - 1, x + 1), y) + fl(Math.max(0, x - 1), y)) / 3;
    if (v < avg * T) {
      let ok = true;
      for (let k = 1; k < RUN && y + k < Y1; k += 3) if (fl(x, y + k) > avg * 0.92) { ok = false; break; }
      if (ok) { t = y - Y0; break; }
    }
    avg += (v - avg) * 0.06;
  }
  top[x] = t;
}
// clean tiny noise in the skyline
const top2 = Int32Array.from(top);
for (let x = 2; x < w - 2; x++) { const q = [top[x - 2], top[x - 1], top[x], top[x + 1], top[x + 2]].sort((a, b) => a - b); top2[x] = q[2]; }
const keep = new Uint8Array(w * h);
for (let x = 0; x < w; x++) for (let y = Math.max(0, top2[x]); y < h; y++) keep[y * w + x] = 1;
// soft edge: blur the binary mask a little
const alphaRaw = Buffer.alloc(w * h);
for (let i = 0; i < w * h; i++) alphaRaw[i] = keep[i] ? 255 : 0;
const alpha = await sharp(alphaRaw, { raw: { width: w, height: h, channels: 1 } }).blur(1.1).toColourspace('b-w').raw().toBuffer();
if (alpha.length !== w * h) throw new Error('alpha size ' + alpha.length + ' vs ' + w * h);
// detail: grayscale facade luminance, stretched around 0.5 so it can modulate a tint
const gray = Buffer.alloc(w * h);
let lo = 1, hi = 0; const vals = [];
for (let i = 0; i < w * h; i += 7) if (keep[i]) vals.push(lum[i]);
vals.sort((a, b) => a - b);
lo = vals[Math.floor(vals.length * 0.03)]; hi = vals[Math.floor(vals.length * 0.97)];
for (let i = 0; i < w * h; i++) gray[i] = Math.max(0, Math.min(255, ((lum[i] - lo) / (hi - lo)) * 255));
for (const outW of [1600, 900]) {
  const rgba = Buffer.alloc(w * h * 4);
  for (let i = 0; i < w * h; i++) { rgba[i * 4] = rgba[i * 4 + 1] = rgba[i * 4 + 2] = gray[i]; rgba[i * 4 + 3] = alpha[i]; }
  const img = sharp(rgba, { raw: { width: w, height: h, channels: 4 } }).resize(outW);
  await img.clone().webp({ quality: 72, alphaQuality: 80 }).toFile(`public/photos/skyline-${outW}.webp`);
  await img.clone().avif({ quality: 48, effort: 6 }).toFile(`public/photos/skyline-${outW}.avif`);
}
await sharp(alphaRaw, { raw: { width: w, height: h, channels: 1 } }).resize(1200).png().toFile(process.env.DEBUG_MASK || "/dev/null").catch(() => {});

// ---- moon: crop the disc, blur away the tile seams, keep the real maria / highland pattern ----
const m = sharp(moonSrc);
await m.extract({ left: 14, top: 14, width: 996, height: 996 }).resize(256).blur(2.4).normalise({ lower: 2, upper: 99 }).greyscale().webp({ quality: 80 }).toFile("public/photos/moon-256.webp");
console.log("done");
