#!/usr/bin/env node
/**
 * Swaps the generated royal assets into the site.
 *
 *   1. Save each generated file into  web/media-raw/royal/  named as in docs/02-asset-prompts.md
 *      (only the ID prefix matters: "H1-anything.mp4", "h1.mov" and "H1 durbar.webm" all work).
 *   2. Run:  npm run media          (only new or changed files are processed)
 *            npm run media -- H1 S3 (redo only some)      npm run media -- --force (redo all)
 *            npm run media -- --scan (only report which files carry a watermark)
 *
 * For each file it writes a web-ready copy to public/media/royal/ and records it in
 * src/shared/assets/manifest.json. Every <Media id="…"> on the site then shows the real
 * file instead of its labelled placeholder — no code changes needed.
 *
 *   all    → the Gemini / Veo sparkle watermark in the bottom-right corner is found and painted out
 *   video  → H.264 MP4 (max 1920 px, no audio, fast start) + a JPG poster;
 *            films that loop on the site (O4, K0–K3, V1, V2) get a seamless cross-faded loop point
 *   image  → WebP (full-screen stills 2400 px, the rest 1800 px on the long side)
 *   cutout → PNG with the magenta background keyed out, the magenta fringe removed, trimmed
 *   logo   → PNG whose transparency is drawn from the gold-on-black artwork, trimmed;
 *            L1 also yields its wordmark alone (HOSHITHA · BOUTIQUE) for the header
 *   audio  → 160 kbps MP3
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const RAW = join(root, "media-raw", "royal");
const OUT = join(root, "public", "media", "royal");
const REGISTRY = join(root, "src", "shared", "assets", "registry.json");
const MANIFEST = join(root, "src", "shared", "assets", "manifest.json");

const registry = JSON.parse(readFileSync(REGISTRY, "utf8"));
const manifest = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, "utf8")) : {};
const argv = process.argv.slice(2);
const FORCE = argv.includes("--force");
const SCAN = argv.includes("--scan");
const only = new Set(argv.filter((a) => !a.startsWith("--")).map((s) => s.toUpperCase()));

/** films that loop on the site get a seamless loop point */
const LOOPS = new Set(["O4", "K0", "K1", "K2", "K3", "V1", "V2"]);
/** stills shown full-screen keep more pixels */
const FULL = new Set(["O1", "O2", "B1"]);

mkdirSync(RAW, { recursive: true });
mkdirSync(OUT, { recursive: true });

/* ───────────────────────── ffmpeg helpers ───────────────────────── */

// ffmpeg runs inside the output folder, so filter arguments can name files there without Windows path escaping
const ff = (args) => {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], { stdio: "inherit", cwd: OUT });
  if (r.status !== 0) throw new Error(`ffmpeg failed: ${args.join(" ")}`);
};
/** raw pixels of one filtered frame */
const pixels = (input, vf, fmt = "gray") => {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-i", input, "-vf", `${vf},format=${fmt}`, "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", fmt, "-"], { maxBuffer: 1 << 30 });
  if (r.status !== 0) throw new Error(`ffmpeg could not read ${input}: ${r.stderr}`);
  return r.stdout;
};
const probe = (file) => {
  const r = spawnSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,duration", "-of", "csv=s=x:p=0", file], { encoding: "utf8" });
  const [w, h, d] = (r.stdout || "").trim().split("x").map(Number);
  return { w: w || undefined, h: h || undefined, d: d || undefined };
};

/* ───────────────────────── the watermark ───────────────────────── */

/**
 * Gemini images carry a four-pointed sparkle 112 px from the bottom-right corner; Veo films
 * carry one ~180 px in, and/or one ~78 px in with the word "Veo" beside it. Each candidate is
 * tested for the sparkle's shape (bright centre and arms, dark diagonals) before it is removed,
 * so a real photograph is never touched.
 */
const MARKS = {
  image: [{ dx: 112, dy: 112, h: 48 }],
  video: [
    { dx: 179, dy: 181, h: 35 },
    { dx: 72, dy: 81, h: 36, veo: true },
  ],
};

function markScore(input, W, H, m, isVideo) {
  const S = Math.round(m.h * 2.4) & ~1;
  const x = Math.round(W - m.dx - S / 2);
  const y = Math.round(H - m.dy - S / 2);
  // a film is averaged over its length, so the still mark stands out from the moving scene
  const vf = isVideo ? `fps=1.4,crop=${S}:${S}:${x}:${y},tmix=frames=10,select='eq(n\\,9)'` : `crop=${S}:${S}:${x}:${y}`;
  const px = pixels(input, vf);
  const c = S / 2;
  const at = (fx, fy, r) => {
    let s = 0;
    let n = 0;
    for (let yy = Math.floor(c + fy - r); yy <= Math.ceil(c + fy + r); yy++)
      for (let xx = Math.floor(c + fx - r); xx <= Math.ceil(c + fx + r); xx++) {
        if ((xx - c - fx) ** 2 + (yy - c - fy) ** 2 > r * r || xx < 0 || yy < 0 || xx >= S || yy >= S) continue;
        s += px[yy * S + xx];
        n++;
      }
    return n ? s / n : 0;
  };
  const h = m.h;
  const core = at(0, 0, h * 0.25);
  const arms = (at(0, -h * 0.45, h * 0.09) + at(0, h * 0.45, h * 0.09) + at(-h * 0.45, 0, h * 0.09) + at(h * 0.45, 0, h * 0.09)) / 4;
  const diag = (at(-h * 0.55, -h * 0.55, h * 0.12) + at(h * 0.55, -h * 0.55, h * 0.12) + at(-h * 0.55, h * 0.55, h * 0.12) + at(h * 0.55, h * 0.55, h * 0.12)) / 4;
  return { core: core - diag, arms: arms - diag };
}

/**
 * Filters that take out every sparkle found in this file, each in the way that leaves no trace:
 *   image  → trimmed just past the mark (real pixels only — nothing is painted in)
 *   video  → only the star's own pixels are filled, from their surroundings (removelogo + a star mask)
 *   cutout / logo → the flat backdrop is simply continued over it
 */
function cleanFilters(input, W, H, meta, maskFile) {
  const isVideo = meta.kind === "video";
  const found = MARKS[isVideo ? "video" : "image"].filter((m) => {
    const s = markScore(input, W, H, m, isVideo);
    return s.core > 6 && s.arms > 5;
  });
  if (!found.length) return { filters: [], found: 0 };

  if (meta.kind === "image") {
    const cut = Math.max(...found.map((m) => m.dx + m.h + 8));
    const even = (n) => n & ~1;
    if (meta.trim === "center") return { filters: [`crop=${even(W - 2 * cut)}:${even(H - 2 * cut)}:${cut}:${cut}`], found: found.length };
    // lose the smaller share of the picture: the right edge of a wide one, the foot of a tall one
    return { filters: [W > H ? `crop=${even(W - cut)}:${H}:0:0` : `crop=${W}:${even(H - cut)}:0:0`], found: found.length };
  }

  if (isVideo) {
    // a four-pointed star a little larger than the mark (|x|^0.9 + |y|^0.9 ≤ r^0.9), plus the word "Veo"
    const star = (m) => `lte(pow(abs(X-${W - m.dx})/${m.h + 6},0.9)+pow(abs(Y-${H - m.dy})/${m.h + 6},0.9),1)`;
    const parts = found.map(star);
    if (found.some((m) => m.veo)) parts.push(`between(X,${W - 66},${W - 12})*between(Y,${H - 44},${H - 10})`);
    ff(["-f", "lavfi", "-i", `color=black:s=${W}x${H}`, "-vf", `format=gray,geq=lum='255*gt(${parts.join("+")},0)',dilation`, "-frames:v", "1", join(OUT, maskFile)]);
    return { filters: [`removelogo=f=${maskFile}`], found: found.length, mask: join(OUT, maskFile) };
  }

  const f = [];
  for (const m of found) {
    const half = m.h + 9;
    f.push(`delogo=x=${W - m.dx - half}:y=${H - m.dy - half}:w=${half * 2}:h=${half * 2}`);
  }
  return { filters: f, found: found.length };
}

/* ───────────────────────── product framing ───────────────────────── */

/**
 * Product photos arrive as landscape studio shots with the piece in the middle. Every tile on
 * the site is a 4:5 portrait, and a plain crop would cut the ends off a wide folded saree. So:
 * find the piece against its backdrop, frame it so it fills about three-quarters of a 4:5 frame
 * (the same scale for every product), and where the frame runs past the photo, continue the
 * studio backdrop above / below it.
 */
function productFrame(input, W, H, marked) {
  // the watermark sits on the floor in the bottom-right corner — the frame simply stays left of it
  const xMax = marked ? W - (MARKS.image[0].dx + MARKS.image[0].h + 8) : W;
  const aw = 400;
  const s = aw / W;
  const ah = Math.round(H * s);
  const px = pixels(input, `scale=${aw}:${ah}`, "rgb24");
  const at = (x, y, c) => px[(y * aw + x) * 3 + c];
  const wmX = Math.floor(xMax * s) - 2;
  // the backdrop of each row, from its outer edges; the piece is whatever stands out from it
  let x0 = aw;
  let x1 = -1;
  let y0 = ah;
  let y1 = -1;
  for (let y = 0; y < ah; y++) {
    const bg = [0, 1, 2].map((c) => {
      let t = 0;
      for (let x = 0; x < 10; x++) t += at(x, y, c) + at(Math.min(wmX, aw - 1) - x, y, c);
      return t / 20;
    });
    let n = 0;
    let rx0 = aw;
    let rx1 = -1;
    for (let x = 10; x < wmX - 10; x++) {
      const d = Math.max(...[0, 1, 2].map((c) => Math.abs(at(x, y, c) - bg[c])));
      if (d > 34) {
        n++;
        if (x < rx0) rx0 = x;
        if (x > rx1) rx1 = x;
      }
    }
    if (n >= 3) {
      if (rx0 < x0) x0 = rx0;
      if (rx1 > x1) x1 = rx1;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
  }
  if (x1 < 0) {
    x0 = aw * 0.2;
    x1 = aw * 0.8;
    y0 = ah * 0.1;
    y1 = ah * 0.9;
  }
  const sx0 = x0 / s;
  const sx1 = x1 / s;
  const sy0 = y0 / s;
  const sy1 = y1 / s;
  const even = (n) => Math.round(n / 2) * 2;
  // the frame: the piece fills at most 74% of its height and 82% of its width — the same scale for all
  let Wf = Math.max(((sy1 - sy0) / 0.74) * 0.8, (sx1 - sx0) / 0.82);
  Wf = even(Math.min(Wf, xMax));
  const Hf = even(Wf * 1.25);
  const fx = even(Math.min(Math.max(0, (sx0 + sx1) / 2 - Wf / 2), xMax - Wf));
  // it stands on its floor: a little floor below it, and all the extra air above, where the wall is plain
  const bottom = Math.min(H, sy1 + Math.min(Hf * 0.1, H - sy1));
  const fy = bottom - Hf;
  const cy = even(Math.max(0, fy));
  const ch = even(bottom - cy);
  const pt = even(Hf - ch);
  const parts = [`[0]format=rgb24,split=2[a][b]`, `[a]crop=${Wf}:${ch}:${fx}:${cy}[mid]`];
  if (pt > 0) {
    // the wall continues: a thin strip from the top of the photo, stretched and softened
    parts.push(`[b]crop=${Wf}:6:${fx}:${cy},scale=${Wf}:${pt},gblur=sigma=30[top]`);
    parts.push(`[top][mid]vstack=2,scale=1440:1800:flags=lanczos[v]`);
  } else {
    parts.push(`[b]nullsink`);
    parts.push(`[mid]scale=1440:1800:flags=lanczos[v]`);
  }
  return parts.join(";");
}

/* ───────────────────────── trimming ───────────────────────── */

/** bounding box of everything brighter than `min` in a grey buffer (a few edge pixels are ignored:
 *  generated artwork often has a faint 1 px frame) */
function bbox(px, W, H, min, edge = 6) {
  let x0 = W;
  let y0 = H;
  let x1 = -1;
  let y1 = -1;
  for (let y = edge; y < H - edge; y++)
    for (let x = edge; x < W - edge; x++)
      if (px[y * W + x] > min) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
  return x1 < 0 ? { x: 0, y: 0, w: W, h: H } : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}
const pad = (b, W, H, p) => {
  const x = Math.max(0, b.x - p);
  const y = Math.max(0, b.y - p);
  const w = Math.min(W, b.x + b.w + p) - x;
  const h = Math.min(H, b.y + b.h + p) - y;
  return { x, y, w: w & ~1, h: h & ~1 };
};
/** the widest empty band of rows inside a box, searched between two fractions of its height */
function splitRow(px, W, b, from, to, min) {
  let best = { len: 0, at: -1 };
  let run = 0;
  for (let y = Math.round(b.y + b.h * from); y < b.y + b.h * to; y++) {
    let n = 0;
    for (let x = b.x; x < b.x + b.w; x++) if (px[y * W + x] > min) n++;
    if (n <= 1) {
      run++;
      if (run > best.len) best = { len: run, at: y - Math.floor(run / 2) };
    } else run = 0;
  }
  return best.at;
}

/* ───────────────────────── files ───────────────────────── */

// R1 (the muse) is only a reference for generating the others; it is not shown on the site
const raw = readdirSync(RAW).filter((f) => !f.startsWith(".") && !/^R1(?:[-_. ]|$)/i.test(f));
const findRaw = (id) => {
  const re = new RegExp(`^${id}(?:[-_. ]|$)`, "i");
  // prefer the most specific name (e.g. "S1-" must not match "S10-")
  return raw.filter((f) => re.test(f)).sort((a, b) => b.length - a.length)[0];
};
/** a short version tag for a written file, so a re-made file is never served from a browser's cache */
const ver = (file) => Math.round(statSync(file).mtimeMs).toString(36).slice(-6);
const url = (name) => `/media/royal/${name}?v=${ver(join(OUT, name))}`;
const stamp = (file) => {
  const s = statSync(file);
  return `${s.size}:${Math.round(s.mtimeMs)}`;
};

const LUMA = "(0.3*r(X,Y)+0.59*g(X,Y)+0.11*b(X,Y))";
const LOGO_ALPHA = `clip((${LUMA}-14)*1.6,0,255)`;
// colour without the black it was blended with, so the logo can also be used as an image
const unmix = (ch) => `clip(${ch}(X,Y)*255/max(${LOGO_ALPHA},1),0,255)`;
const LOGO_VF = `format=rgba,geq=r='${unmix("r")}':g='${unmix("g")}':b='${unmix("b")}':a='${LOGO_ALPHA}'`;

let done = 0;
let skipped = 0;
const missing = [];
for (const [id, meta] of Object.entries(registry)) {
  if (only.size && !only.has(id)) continue;
  const src = findRaw(id);
  if (!src) {
    missing.push(id);
    continue;
  }
  const input = join(RAW, src);
  const base = meta.file;
  const from = stamp(input);

  if (SCAN) {
    if (meta.kind === "audio") continue;
    const { w, h } = probe(input);
    const isVideo = meta.kind === "video";
    const scores = MARKS[isVideo ? "video" : "image"].map((m) => markScore(input, w, h, m, isVideo));
    console.log(`${id.padEnd(4)} ${scores.map((s) => `core ${s.core.toFixed(0).padStart(4)} arms ${s.arms.toFixed(0).padStart(4)}`).join("  |  ")}`);
    continue;
  }
  if (!FORCE && manifest[id]?.from === from && existsSync(join(root, "public", manifest[id].src.split("?")[0]))) {
    skipped++;
    continue;
  }

  process.stdout.write(`• ${id.padEnd(4)} ${src}  →  `);
  try {
    const { w: W, h: H, d: D } = probe(input);
    const isVideo = meta.kind === "video";
    const clean = meta.kind === "audio" ? { filters: [], found: 0 } : cleanFilters(input, W, H, meta, `${base}.mask.png`);
    const pre = clean.filters.length ? `${clean.filters.join(",")},` : "";
    const note = clean.found ? ` (watermark removed)` : "";

    if (isVideo) {
      const out = join(OUT, `${base}.mp4`);
      const crf = id.startsWith("O") ? "19" : "21";
      const prep = `${pre}scale='min(1920,iw)':-2:flags=lanczos,format=yuv420p`;
      const enc = ["-an", "-c:v", "libx264", "-preset", "slow", "-crf", crf, "-movflags", "+faststart", out];
      if (LOOPS.has(id) && D) {
        // the end dissolves into the beginning, so the loop never jumps
        const F = Math.min(1.2, D * 0.15);
        ff(["-i", input, "-filter_complex", `[0:v]${prep},split[a][b];[a]trim=start=${F},setpts=PTS-STARTPTS[main];[b]trim=end=${F},setpts=PTS-STARTPTS[head];[main][head]xfade=transition=fade:duration=${F}:offset=${(D - 2 * F).toFixed(3)},format=yuv420p[v]`, "-map", "[v]", ...enc]);
      } else {
        ff(["-i", input, "-vf", prep, ...enc]);
      }
      if (clean.mask) rmSync(clean.mask);
      ff(["-ss", id === "O3" ? "0" : "0.4", "-i", out, "-frames:v", "1", "-q:v", "3", join(OUT, `${base}.jpg`)]);
      const p = probe(out);
      manifest[id] = { kind: "video", src: url(`${base}.mp4`), poster: url(`${base}.jpg`), w: p.w, h: p.h, duration: p.d, from };
    } else if (meta.kind === "image" && meta.trim === "product") {
      // a product: found on its studio backdrop and framed in a 4:5 portrait with even air around it
      const out = join(OUT, `${base}.webp`);
      ff(["-i", input, "-filter_complex", productFrame(input, W, H, clean.found > 0), "-map", "[v]", "-c:v", "libwebp", "-quality", "86", "-compression_level", "6", "-preset", "photo", out]);
      const p = probe(out);
      manifest[id] = { kind: "image", src: url(`${base}.webp`), w: p.w, h: p.h, from };
    } else if (meta.kind === "image") {
      const out = join(OUT, `${base}.webp`);
      const max = FULL.has(id) ? 2400 : 1800;
      const fit = W >= H ? `scale='min(${max},iw)':-2` : `scale=-2:'min(${max},ih)'`;
      ff(["-i", input, "-vf", `${pre}${fit}:flags=lanczos`, "-c:v", "libwebp", "-quality", "84", "-compression_level", "6", "-preset", "photo", out]);
      const p = probe(out);
      manifest[id] = { kind: "image", src: url(`${base}.webp`), w: p.w, h: p.h, from };
    } else if (meta.kind === "cutout") {
      const out = join(OUT, `${base}.png`);
      const tmp = join(OUT, `${base}.tmp.png`);
      // key out the background colour actually used (sampled from the corner)
      const c = pixels(input, "crop=16:16:8:8", "rgb24");
      let r = 0;
      let g = 0;
      let b = 0;
      for (let i = 0; i < c.length; i += 3) {
        r += c[i];
        g += c[i + 1];
        b += c[i + 2];
      }
      const n = c.length / 3;
      const hex = [r, g, b].map((v) => Math.round(v / n).toString(16).padStart(2, "0")).join("");
      const despill = (ch) => `${ch}(X,Y)-0.9*max(0,min(r(X,Y),b(X,Y))-g(X,Y))`;
      ff(["-i", input, "-vf", `${pre}scale='min(1600,iw)':-2:flags=lanczos,format=rgba,colorkey=0x${hex}:0.3:0.12,geq=r='${despill("r")}':g='g(X,Y)':b='${despill("b")}':a='alpha(X,Y)'`, tmp]);
      const t = probe(tmp);
      const a = pixels(tmp, "alphaextract");
      const box = pad(bbox(a, t.w, t.h, 24, 2), t.w, t.h, Math.round(t.w * 0.015));
      ff(["-i", tmp, "-vf", `crop=${box.w}:${box.h}:${box.x}:${box.y}`, out]);
      rmSync(tmp);
      manifest[id] = { kind: "cutout", src: url(`${base}.png`), w: box.w, h: box.h, from };
    } else if (meta.kind === "logo") {
      const out = join(OUT, `${base}.png`);
      const lum = pixels(input, `${pre}null`);
      const art = bbox(lum, W, H, 30);
      const box = pad(art, W, H, Math.round(Math.max(W, H) * 0.012));
      ff(["-i", input, "-vf", `${pre}crop=${box.w}:${box.h}:${box.x}:${box.y},${LOGO_VF}`, out]);
      manifest[id] = { kind: "logo", src: url(`${base}.png`), w: box.w, h: box.h, from };
      // the master logo also gives its wordmark alone, for the header
      if (id === "L1") {
        const cut = splitRow(lum, W, art, 0.45, 0.92, 30);
        if (cut > 0) {
          const lower = new Uint8Array(lum);
          for (let i = 0; i < cut * W; i++) lower[i] = 0;
          const word = pad(bbox(lower, W, H, 30), W, H, Math.round(Math.max(W, H) * 0.008));
          const wout = join(OUT, `${base}-wordmark.png`);
          ff(["-i", input, "-vf", `${pre}crop=${word.w}:${word.h}:${word.x}:${word.y},${LOGO_VF}`, wout]);
          manifest[id].wordmark = { src: url(`${base}-wordmark.png`), w: word.w, h: word.h };
        }
      }
    } else if (meta.kind === "audio") {
      const out = join(OUT, `${base}.mp3`);
      ff(["-i", input, "-vn", "-c:a", "libmp3lame", "-b:a", "160k", out]);
      manifest[id] = { kind: "audio", src: url(`${base}.mp3`), from };
    }
    done++;
    console.log(`ok${note}`);
  } catch (e) {
    console.log("FAILED");
    console.error(`  ${e.message}`);
  }
}

if (!SCAN) {
  writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");
  console.log(`\n${done} file(s) processed${skipped ? `, ${skipped} unchanged` : ""}. ${Object.keys(manifest).length} of ${Object.keys(registry).length} assets are now live on the site.`);
  if (missing.length && !only.size) console.log(`Still showing placeholders: ${missing.join(", ")}`);
}
const unknown = raw.filter((f) => !Object.keys(registry).some((id) => new RegExp(`^${id}(?:[-_. ]|$)`, "i").test(f)) && extname(f));
if (unknown.length) console.log(`Not recognised (rename them to start with their ID): ${unknown.join(", ")}`);
