// Turns public/media/raw into web-ready files in public/media/v (video) and public/media/img (photos).
// Needs ffmpeg on PATH. Run after fetch-media.mjs.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public", "media");
const raw = path.join(root, "..", "..", "media-raw");
const vOut = path.join(root, "v");
const iOut = path.join(root, "img");
fs.mkdirSync(vOut, { recursive: true });
fs.mkdirSync(iOut, { recursive: true });

const WARM = "eq=contrast=1.06:saturation=1.1:gamma=0.97,colorbalance=rs=0.05:gs=-0.02:bs=-0.07:rm=0.04:bm=-0.04";
const GOLD = "eq=contrast=1.08:saturation=1.05,colorbalance=rs=0.08:gs=0.02:bs=-0.12:rm=0.06:bm=-0.06";

// [id, out, { ss, t, w, grade, gop, crf }]
const VIDEOS = [
  ["v-silk-emerald", "silk", { ss: 5, t: 13, w: 1920, grade: "eq=contrast=1.12:saturation=1.08:gamma=0.9", crf: 22 }],
  ["v-temple-entrance", "temple-entrance", { t: 14.5, w: 1600, grade: GOLD, crf: 24 }],
  ["v-temple-entrance", "temple-entrance-scrub", { t: 14.5, w: 1280, grade: GOLD, gop: 4, crf: 26 }],
  ["v-bride-garden", "bride-garden", { w: 1600, grade: WARM, crf: 24 }],
  ["v-bride-walk", "bride-walk", { w: 1600, grade: WARM, crf: 24 }],
  ["v-bride-jewel", "bride-jewel", { w: 1600, grade: WARM, crf: 24 }],
  ["v-bride-portrait", "bride-portrait", { w: 1600, grade: WARM, crf: 24 }],
  ["v-kanchi-vertical", "kanchi-vertical", { w: 720, grade: WARM, crf: 25 }],
  ["v-gopuram", "gopuram", { ss: 2, t: 12, w: 1600, grade: GOLD + ",eq=saturation=1.25", crf: 24 }],
  ["v-stone-temple", "stone-temple", { w: 1600, grade: GOLD, crf: 24 }],
  ["v-handloom", "handloom", { w: 1600, grade: WARM, crf: 24 }],
];

const only = process.argv.slice(2);
for (const [id, out, o] of VIDEOS) {
  if (only.length && !only.includes(out)) continue;
  const src = path.join(raw, id + ".mp4");
  const dst = path.join(vOut, out + ".mp4");
  const args = ["-v", "error", "-y"];
  if (o.ss) args.push("-ss", String(o.ss));
  args.push("-i", src);
  if (o.t) args.push("-t", String(o.t));
  args.push(
    "-an",
    "-vf", `scale=${o.w}:-2:flags=lanczos,${o.grade},format=yuv420p`,
    "-c:v", "libx264", "-preset", "slow", "-crf", String(o.crf ?? 24),
    "-movflags", "+faststart",
  );
  if (o.gop) args.push("-g", String(o.gop), "-keyint_min", String(o.gop), "-sc_threshold", "0");
  args.push(dst);
  execFileSync("ffmpeg", args);
  // poster = first frame
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", dst, "-frames:v", "1", "-q:v", "3", path.join(vOut, out + ".jpg")]);
  console.log("video", out, (fs.statSync(dst).size / 1e6).toFixed(1) + " MB");
}

if (!only.length || only.includes("img")) {
  for (const f of fs.readdirSync(raw)) {
    if (!/^(p|f|l|pl)-.*\.jpe?g$/.test(f)) continue;
    const dst = path.join(iOut, f.replace(/\.jpeg$/, ".jpg"));
    execFileSync("ffmpeg", ["-v", "error", "-y", "-i", path.join(raw, f), "-q:v", "3", dst]);
  }
  fs.copyFileSync(path.join(raw, "t-crepe-satin-nor.jpg"), path.join(iOut, "satin-normal.jpg"));
  console.log("images copied");
}
