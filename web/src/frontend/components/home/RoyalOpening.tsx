"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { assetFile } from "@/shared/assets";
import { OPENING_KEY, useExperience } from "@/frontend/state/experience";
import { useT } from "@/frontend/i18n";
import { Wordmark } from "@/frontend/components/brand/Logo";

/**
 * Shot 0 — the opening, once per visit.
 * Emerald silk fills the screen; the crest stitches itself into it in gold thread (O3) and,
 * as the last stitch lands, the film dissolves into the finished silk breathing in a slow
 * loop (O4) while HOSHITHA · BOUTIQUE is drawn out beneath it. A moment later the cloth rolls
 * itself up from the hem into a real 3D roll — it thickens as it gathers, shows the duller
 * reverse of the silk, and throws a soft shadow on the film below — and lifts away. The
 * visitor can hurry it with a scroll (or "Skip"); the whole opening takes about eight
 * seconds and does not return until the site is opened again.
 */

type Progress = { target: number; value: number; committed: boolean; done: boolean };
/** `video`: three.js leaves video frames in sRGB for custom shaders, so the shader decodes them itself */
type Layer = { tex: THREE.Texture; res: [number, number]; video?: boolean };
/** what the cloth shows: layer a, dissolving into layer b by `mix` */
type Sources = { a: Layer | null; b: Layer | null; mix: number; placeholder: boolean };

/** the opening already played in this visit (set before paint by the head script) */
const skipped = () => document.documentElement.classList.contains("hb-skip-opening");

/** the stitching film plays a little quicker than life, so the opening never drags */
const RATE = 1.6;
/** seconds of dissolve from the stitching film into the breathing loop */
const XF = 1;
/** after the wordmark appears: how long the finished silk rests before rolling itself up */
const REST_MS = 1700;
/** how long the roll takes on its own */
const ROLL_S = 2.4;
/** past this point the roll is let go and lifts away by itself */
const LET_GO = 0.6;
/** the silk is drawn a little higher than centre, so the wordmark has room beneath the crest */
const LIFT = 0.05;

/* ─────────────────────────── textures ─────────────────────────── */

function prep<T extends THREE.Texture>(t: T): T {
  t.colorSpace = THREE.SRGBColorSpace;
  // beyond its edges the silk continues as its own mirror image, never a hard border
  t.wrapS = THREE.MirroredRepeatWrapping;
  t.wrapT = THREE.MirroredRepeatWrapping;
  t.minFilter = THREE.LinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = false;
  return t;
}

const imageLayer = (src: string) =>
  new Promise<Layer>((resolve, reject) => {
    new THREE.TextureLoader().load(
      src,
      (t) => {
        const img = t.image as HTMLImageElement;
        resolve({ tex: prep(t), res: [img.naturalWidth || img.width, img.naturalHeight || img.height] });
      },
      undefined,
      reject,
    );
  });

const videoLayer = (v: HTMLVideoElement): Layer => ({ tex: prep(new THREE.VideoTexture(v)), res: [v.videoWidth || 1920, v.videoHeight || 1080], video: true });

function makeVideo(src: string, loop: boolean) {
  const v = document.createElement("video");
  v.src = src;
  v.muted = true;
  v.defaultMuted = true;
  v.playsInline = true;
  v.loop = loop;
  v.preload = "auto";
  v.setAttribute("playsinline", "");
  v.setAttribute("muted", "");
  return v;
}

/** Until O3/O4 exist: an emerald silk drawn on canvas, with the slot labelled where the crest goes. */
function placeholderLayer(): Layer {
  const c = document.createElement("canvas");
  c.width = 2048;
  c.height = 1152;
  const g = c.getContext("2d")!;
  const W = c.width;
  const H = c.height;
  const base = g.createRadialGradient(W * 0.5, H * 0.45, 50, W * 0.5, H * 0.5, W * 0.75);
  base.addColorStop(0, "#14593f");
  base.addColorStop(0.55, "#0b3a29");
  base.addColorStop(1, "#04170f");
  g.fillStyle = base;
  g.fillRect(0, 0, W, H);
  g.save();
  g.filter = "blur(46px)";
  for (let i = -4; i < 12; i++) {
    const x = i * 230;
    const lit = i % 2 === 0;
    g.fillStyle = lit ? "rgba(120,200,160,0.16)" : "rgba(0,0,0,0.28)";
    g.beginPath();
    g.moveTo(x, 0);
    g.bezierCurveTo(x + 260, H * 0.3, x + 120, H * 0.65, x + 520, H);
    g.lineTo(x + 520 + (lit ? 70 : 120), H);
    g.bezierCurveTo(x + 220 + 90, H * 0.65, x + 330 + 70, H * 0.3, x + (lit ? 70 : 120), 0);
    g.fill();
  }
  g.restore();
  const cx = W / 2;
  const cy = H * 0.44;
  g.strokeStyle = "rgba(220,185,110,0.55)";
  g.lineWidth = 2;
  g.beginPath();
  g.arc(cx, cy, 230, 0, Math.PI * 2);
  g.stroke();
  g.textAlign = "center";
  g.fillStyle = "rgba(233,213,163,0.95)";
  g.font = "600 30px Jost, Arial, sans-serif";
  g.fillText("VIDEO · O3-embroidery.mp4", cx, cy - 22);
  g.fillStyle = "rgba(246,241,231,0.7)";
  g.font = "400 24px Jost, Arial, sans-serif";
  g.fillText("then loops  VIDEO · O4-silk-loop.mp4", cx, cy + 22);
  return { tex: prep(new THREE.CanvasTexture(c)), res: [W, H] };
}

/* ─────────────────────────── shaders ─────────────────────────── */

const VERT = /* glsl */ `
  uniform float uYr;      // height of the roll line (plane units; the plane is 2 tall)
  uniform float uR0;      // radius of the innermost turn
  uniform float uK;       // growth of the radius per radian (cloth thickness / 2π)
  uniform float uTime;
  uniform float uH;
  varying vec2 vUv;
  varying vec3 vN;
  varying float vS;
  varying float vRolled;
  void main() {
    vUv = uv;
    vec3 p = position;
    // the roll line is never ruler-straight: a slow, slight unevenness like real cloth
    float yr = uYr + 0.010 * sin(p.x * 1.6 + uTime * 0.7) + 0.006 * sin(p.x * 4.3 - uTime * 0.4);
    float bottom = -uH * 0.5;
    float L = max(yr - bottom, 0.0);
    float s = yr - p.y;
    vec3 n = vec3(0.0, 0.0, 1.0);
    vRolled = 0.0;
    if (s > 0.0) {
      // wind the cloth onto a spiral: the hem is the innermost turn, the roll line the outermost
      float u = L - s;
      float thIn = (-uR0 + sqrt(uR0 * uR0 + 4.0 * uK * u)) / (2.0 * uK);
      float thAll = (-uR0 + sqrt(uR0 * uR0 + 4.0 * uK * L)) / (2.0 * uK);
      float r = uR0 + uK * thIn;
      float rOut = uR0 + uK * thAll;
      float phi = thAll - thIn;
      vec2 c = vec2(yr, rOut);
      vec2 q = c + r * vec2(-sin(phi), -cos(phi));
      p.y = q.x;
      p.z = q.y;
      n = vec3(0.0, sin(phi), cos(phi));
      vRolled = 1.0;
    } else {
      // the hanging silk breathes, and is pulled a little near the roll
      float near = exp(s / 0.22);
      p.z += (0.006 * sin(p.x * 2.1 + uTime * 0.8) + 0.004 * sin(p.y * 3.0 - uTime * 0.6)) * (0.35 + near);
      p.z += near * 0.012;
    }
    vS = s;
    vN = n;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const FRAG = /* glsl */ `
  uniform sampler2D uTexA;
  uniform sampler2D uTexB;
  uniform vec2 uResA;
  uniform vec2 uResB;
  uniform float uMix;
  uniform float uVidA;
  uniform float uVidB;
  uniform float uLift;
  uniform vec2 uPlane;
  uniform float uTime;
  uniform float uPlaceholder;
  uniform float uFade;
  varying vec2 vUv;
  varying vec3 vN;
  varying float vS;
  varying float vRolled;
  vec2 coverUv(vec2 uv, vec2 box, vec2 tex) {
    float rb = box.x / box.y, rt = tex.x / tex.y;
    vec2 sc = rb > rt ? vec2(1.0, rt / rb) : vec2(rb / rt, 1.0);
    return (uv - 0.5) * sc + 0.5 - vec2(0.0, uLift);
  }
  vec3 toLinear(vec3 c) {
    return mix(c * 0.0773993808, pow(c * 0.9478672986 + 0.0521327014, vec3(2.4)), step(vec3(0.04045), c));
  }
  void main() {
    vec3 a = texture2D(uTexA, coverUv(vUv, uPlane, uResA)).rgb;
    vec3 b = texture2D(uTexB, coverUv(vUv, uPlane, uResB)).rgb;
    a = mix(a, toLinear(a), uVidA);
    b = mix(b, toLinear(b), uVidB);
    vec3 col = mix(a, b, uMix);
    // the placeholder silk gets a slow travelling sheen so it reads as cloth
    col += uPlaceholder * vec3(0.05, 0.09, 0.07) * smoothstep(0.6, 1.0, sin(vUv.x * 5.0 + vUv.y * 2.5 - uTime * 0.5));
    vec3 N = normalize(vN);
    bool front = gl_FrontFacing;
    if (!front) N = -N;
    vec3 Ldir = normalize(vec3(-0.45, 0.65, 0.9));
    float diff = max(dot(N, Ldir), 0.0);
    float spec = pow(max(dot(reflect(-Ldir, N), vec3(0.0, 0.0, 1.0)), 0.0), 36.0);
    vec3 c;
    if (front) {
      // flat silk keeps the film's own light; only the roll is lit
      c = mix(col, col * (0.52 + 0.62 * diff), vRolled) + vec3(1.0, 0.92, 0.74) * spec * 0.28 * vRolled;
    } else {
      // the reverse of silk: the same colour, matte and darker
      float l = dot(col, vec3(0.3, 0.59, 0.11));
      vec3 rev = mix(vec3(l), col, 0.55) * 0.55;
      c = rev * (0.4 + 0.75 * diff) + vec3(1.0, 0.9, 0.7) * spec * 0.06;
    }
    // where the hanging silk meets the roll, a soft contact shadow
    if (vRolled < 0.5) c *= 1.0 - 0.42 * exp(vS / 0.05);
    gl_FragColor = vec4(c * uFade, 1.0);
    #include <colorspace_fragment>
  }
`;

/* the shadow the roll throws onto the film below it */
const SHADOW_FRAG = /* glsl */ `
  uniform float uYr;
  uniform float uOn;
  varying vec2 vUv;
  varying float vY;
  void main() {
    float d = uYr - vY;
    float a = d > 0.0 ? 0.62 * exp(-d / 0.16) + 0.18 * exp(-d / 0.6) : 0.0;
    gl_FragColor = vec4(0.0, 0.0, 0.0, a * uOn);
  }
`;
const SHADOW_VERT = /* glsl */ `
  varying vec2 vUv;
  varying float vY;
  void main() { vUv = uv; vY = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;

/* ─────────────────────────── the cloth ─────────────────────────── */

function Cloth({ progress, sources, fade }: { progress: { current: Progress }; sources: { current: Sources }; fade: { current: number } }) {
  const { size } = useThree();
  const aspect = size.width / size.height;
  const W = 2 * aspect;
  const H = 2;
  const geo = useMemo(() => new THREE.PlaneGeometry(W, H, 36, 460), [W]);
  const shadowGeo = useMemo(() => new THREE.PlaneGeometry(W * 1.2, H * 1.4), [W]);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: FRAG,
        side: THREE.DoubleSide,
        toneMapped: false,
        uniforms: {
          uTexA: { value: null },
          uTexB: { value: null },
          uResA: { value: new THREE.Vector2(16, 9) },
          uResB: { value: new THREE.Vector2(16, 9) },
          uMix: { value: 0 },
          uVidA: { value: 0 },
          uVidB: { value: 0 },
          uLift: { value: LIFT },
          uPlane: { value: new THREE.Vector2(W, H) },
          uYr: { value: -1.05 },
          uR0: { value: 0.066 },
          uK: { value: 0.0065 / (Math.PI * 2) },
          uTime: { value: 0 },
          uH: { value: H },
          uPlaceholder: { value: 0 },
          uFade: { value: 0 },
        },
      }),
    [], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const shadowMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SHADOW_VERT,
        fragmentShader: SHADOW_FRAG,
        transparent: true,
        depthWrite: false,
        uniforms: { uYr: { value: -1.05 }, uOn: { value: 0 } },
      }),
    [],
  );

  // uniforms are reached through the meshes, so React never sees a memoised value change
  const clothMesh = useRef<THREE.Mesh>(null);
  const shadowMesh = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    const s = sources.current;
    const cloth = clothMesh.current;
    const shade = shadowMesh.current;
    if (!s.a || !cloth || !shade) return;
    const u = (cloth.material as THREE.ShaderMaterial).uniforms;
    const su = (shade.material as THREE.ShaderMaterial).uniforms;
    const v = progress.current.value;
    // the roll line travels from just below the hem to well above the top edge, so the roll lifts away
    const yr = -H / 2 - 0.02 + v * (H + 0.5);
    const b = s.b ?? s.a;
    u.uTexA.value = s.a.tex;
    u.uTexB.value = b.tex;
    u.uResA.value.set(s.a.res[0], s.a.res[1]);
    u.uResB.value.set(b.res[0], b.res[1]);
    u.uMix.value = s.b ? s.mix : 0;
    u.uVidA.value = s.a.video ? 1 : 0;
    u.uVidB.value = b.video ? 1 : 0;
    u.uPlane.value.set(W, H);
    u.uYr.value = yr;
    u.uTime.value = state.clock.elapsedTime;
    u.uPlaceholder.value = s.placeholder ? 1 : 0;
    u.uFade.value = fade.current;
    su.uYr.value = yr;
    su.uOn.value = Math.min(1, v * 12) * (1 - Math.max(0, (v - 0.85) / 0.15));
  });

  return (
    <>
      <mesh ref={shadowMesh} geometry={shadowGeo} material={shadowMat} position={[0, 0, -0.01]} />
      <mesh ref={clothMesh} geometry={geo} material={mat} />
    </>
  );
}

/* ─────────────────────────── the overlay ─────────────────────────── */

export default function RoyalOpening() {
  const t = useT();
  const tier = useExperience((s) => s.tier);
  const setOpeningDone = useExperience((s) => s.setOpeningDone);
  const setUnveiling = useExperience((s) => s.setUnveiling);
  const [alive, setAlive] = useState(true);
  const [ready, setReady] = useState(false);
  const [showMark, setShowMark] = useState(false);
  const progress = useRef<Progress>({ target: 0, value: 0, committed: false, done: false });
  const sources = useRef<Sources>({ a: null, b: null, mix: 0, placeholder: false });
  const fade = useRef(0);
  const root = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const hint = useRef<HTMLDivElement>(null);
  const autoRoll = useRef<(() => void) | null>(null);

  // already opened in this visit → step aside at once (the head script has already hidden it)
  useEffect(() => {
    if (skipped()) {
      setOpeningDone();
      const id = requestAnimationFrame(() => setAlive(false));
      return () => cancelAnimationFrame(id);
    }
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
  }, [setOpeningDone]);

  // what the cloth shows: O3's first frame at once → O3 stitching → dissolve into the O4 loop
  useEffect(() => {
    if (!alive || skipped()) return;
    const s = sources.current;
    const o3 = assetFile("O3");
    const o4 = assetFile("O4");
    const o2 = assetFile("O2");
    const videos: HTMLVideoElement[] = [];
    const textures: THREE.Texture[] = [];
    let cancelled = false;
    const timers: number[] = [];

    const show = (l: Layer, placeholder = false) => {
      if (cancelled) return;
      textures.push(l.tex);
      s.a = l;
      s.placeholder = placeholder;
      setReady(true);
    };
    const dissolveTo = (l: Layer, dur: number, then?: () => void) => {
      if (cancelled) return;
      textures.push(l.tex);
      if (!s.a) return show(l);
      s.b = l;
      s.mix = 0;
      gsap.to(s, {
        mix: 1,
        duration: dur,
        ease: "sine.inOut",
        onComplete: () => {
          s.a = l;
          s.b = null;
          s.mix = 0;
          then?.();
        },
      });
    };
    const whenPlaying = (v: HTMLVideoElement, fn: () => void) => {
      if (!v.paused && v.readyState >= 3) fn();
      else v.addEventListener("playing", fn, { once: true });
    };
    const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms));

    if (o3) {
      const v3 = makeVideo(o3.src, false);
      v3.defaultPlaybackRate = RATE;
      v3.playbackRate = RATE;
      const v4 = o4 ? makeVideo(o4.src, true) : null;
      videos.push(v3);
      if (v4) videos.push(v4);
      // the very first frame, at once, so the screen is never empty while the film loads
      if (o3.poster) imageLayer(o3.poster).then((l) => !s.a && show(l)).catch(() => {});
      whenPlaying(v3, () => show(videoLayer(v3)));
      v3.play().catch(() => {
        // the browser would not play it (e.g. battery saver): show the finished embroidery instead
        if (o2) imageLayer(o2.src).then((l) => dissolveTo(l, 1.2, () => setShowMark(true))).catch(() => setShowMark(true));
        else setShowMark(true);
      });
      let handed = false;
      const handOver = () => {
        if (handed || cancelled) return;
        handed = true;
        setShowMark(true);
        if (!v4) return;
        v4.currentTime = 0;
        whenPlaying(v4, () => dissolveTo(videoLayer(v4), XF, () => v3.pause()));
        v4.play().catch(() => {});
      };
      v3.addEventListener("timeupdate", () => {
        if (v3.duration && v3.currentTime > v3.duration - XF * RATE - 0.1) handOver();
      });
      v3.addEventListener("ended", handOver);
      // a slow connection never holds the visitor at the door
      later(handOver, 9000);
    } else if (o4) {
      const v4 = makeVideo(o4.src, true);
      videos.push(v4);
      if (o4.poster) imageLayer(o4.poster).then((l) => !s.a && show(l)).catch(() => {});
      whenPlaying(v4, () => show(videoLayer(v4)));
      v4.play().catch(() => {});
      later(() => setShowMark(true), 1400);
    } else if (o2) {
      imageLayer(o2.src).then((l) => {
        show(l);
        later(() => setShowMark(true), 900);
      });
    } else {
      show(placeholderLayer(), true);
      later(() => setShowMark(true), 1200);
    }
    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
      gsap.killTweensOf(s);
      videos.forEach((v) => {
        v.pause();
        v.removeAttribute("src");
        v.load();
      });
      textures.forEach((tx) => tx.dispose());
      s.a = s.b = null;
    };
  }, [alive]);

  // the wordmark is drawn out from its centre, like gold thread pulled tight
  useEffect(() => {
    if (!showMark || !mark.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".om-wipe", { clipPath: "inset(0% 50% 0% 50%)", y: 14 }, { clipPath: "inset(0% 0% 0% 0%)", y: 0, duration: 1.3, ease: "expo.inOut" });
      if (hint.current) gsap.fromTo(hint.current, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 1, delay: 0.7 });
    }, mark);
    return () => ctx.revert();
  }, [showMark]);

  // a moment after the wordmark is drawn, the cloth rolls itself up
  useEffect(() => {
    if (!showMark) return;
    const id = window.setTimeout(() => autoRoll.current?.(), REST_MS);
    return () => clearTimeout(id);
  }, [showMark]);

  // the roll — by itself, or hurried along by the visitor's scroll
  useEffect(() => {
    if (!alive || skipped()) return;
    const p = progress.current;
    const per = () => 1 / (window.innerHeight * 1.2);
    // the roll that happens by itself; a scroll takes over from it, and it resumes when the hand rests
    let auto: gsap.core.Tween | null = null;
    let resume = 0;
    const letGo = () => {
      p.committed = true;
      p.target = 1;
    };
    const rollOnItsOwn = () => {
      if (p.committed || auto) return;
      setUnveiling();
      auto = gsap.to(p, {
        target: 1,
        duration: ROLL_S * (1 - p.target),
        ease: p.target > 0.02 ? "power1.inOut" : "power2.inOut",
        onUpdate: () => void (p.target >= LET_GO && letGo()),
      });
    };
    autoRoll.current = rollOnItsOwn;
    const push = (d: number) => {
      if (p.committed) return;
      if (auto) {
        auto.kill();
        auto = null;
      }
      clearTimeout(resume);
      resume = window.setTimeout(rollOnItsOwn, 1500);
      p.target = Math.min(1, Math.max(0, p.target + d));
      if (p.target > 0.004) setUnveiling();
      // once the roll is well on its way it is let go and lifts away — no way back this visit
      if (p.target >= LET_GO) letGo();
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const dy = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY;
      push(dy * per());
    };
    let lastY = 0;
    const onTouchStart = (e: TouchEvent) => (lastY = e.touches[0].clientY);
    const onTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      const y = e.touches[0].clientY;
      push((lastY - y) * per() * 1.5);
      lastY = y;
    };
    const onKey = (e: KeyboardEvent) => {
      if (["ArrowDown", "PageDown", " ", "Spacebar"].includes(e.key)) {
        e.preventDefault();
        push(0.18);
      }
      if (["ArrowUp", "PageUp"].includes(e.key)) {
        e.preventDefault();
        push(-0.18);
      }
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("keydown", onKey);

    const finish = () => {
      if (p.done) return;
      p.done = true;
      try {
        sessionStorage.setItem(OPENING_KEY, "1");
      } catch {}
      document.documentElement.classList.remove("hb-locked");
      window.scrollTo(0, 0);
      setOpeningDone();
      gsap.to(root.current, { opacity: 0, duration: 0.5, onComplete: () => setAlive(false) });
    };

    if (process.env.NODE_ENV !== "production") (window as unknown as { __hbOpening: Progress }).__hbOpening = p;
    const tick = (_: number, deltaMs: number) => {
      const dt = Math.min(0.05, deltaMs / 1000);
      // the cloth answers the hand with a little weight, faster once it is let go
      const k = 1 - Math.exp(-dt * (p.committed ? 4 : 6));
      const step = (p.target - p.value) * k;
      // once let go, it lifts away at a steady pace rather than easing in forever
      p.value += p.committed ? Math.max(step, dt * 0.55) : step;
      if (p.committed && p.value >= 0.995) {
        p.value = 1;
        finish();
      }
      if (sources.current.a) fade.current = Math.min(1, fade.current + dt * 0.8);
      const v = p.value;
      // solid until the first turn of the roll, so nothing shows through before the silk is drawn
      if (root.current) root.current.style.backgroundColor = v > 0.0008 ? "transparent" : "#0b0907";
      if (mark.current) {
        mark.current.style.opacity = String(Math.max(0, 1 - v * 5));
        mark.current.style.transform = `translate3d(0, ${-v * 140}px, 0)`;
      }
      if (veil.current) veil.current.style.opacity = String(fade.current * Math.max(0, 1 - v * 4));
      if (hint.current) hint.current.style.visibility = v > 0.06 ? "hidden" : "visible";
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      auto?.kill();
      clearTimeout(resume);
      autoRoll.current = null;
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("keydown", onKey);
    };
  }, [alive, setOpeningDone, setUnveiling]);

  if (!alive) return null;

  const skip = () => {
    const p = progress.current;
    setUnveiling();
    p.committed = true;
    p.target = 1;
  };

  return (
    <div ref={root} className="hb-opening fixed inset-0 z-[80] touch-none select-none bg-noir" role="dialog" aria-label="Hoshitha Boutique">
      {tier > 0 ? (
        <Canvas
          flat
          dpr={[1, 1.5]}
          gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
          camera={{ fov: 30, position: [0, 0, 1 / Math.tan((15 * Math.PI) / 180)], near: 0.1, far: 20 }}
        >
          {ready && <Cloth progress={progress} sources={sources} fade={fade} />}
        </Canvas>
      ) : (
        <FallbackCloth progress={progress} />
      )}

      {/* candle-dark edges, as if the silk hung in a palace hall; gone as soon as the roll begins */}
      <div
        ref={veil}
        className="pointer-events-none absolute inset-0 opacity-0"
        style={{
          background:
            "linear-gradient(0deg, rgba(6,5,4,0.86) 0%, rgba(6,5,4,0.5) 13%, rgba(6,5,4,0) 30%), radial-gradient(ellipse 75% 70% at 50% 42%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.42) 100%)",
        }}
      />

      {/* HOSHITHA · BOUTIQUE, beneath the embroidered crest */}
      <div ref={mark} className="pointer-events-none absolute inset-x-0 bottom-[4.6rem] flex flex-col items-center md:bottom-[5.2rem]" style={{ opacity: showMark ? undefined : 0 }}>
        <div className="om-wipe" style={{ clipPath: "inset(0% 50% 0% 50%)" }}>
          <h1 aria-label="Hoshitha Boutique">
            <Wordmark size="lg" foil className="!h-[clamp(2.1rem,3.9vw,3.4rem)]" />
          </h1>
        </div>
      </div>

      <div ref={hint} className="absolute inset-x-0 bottom-5 flex flex-col items-center gap-2.5 opacity-0 md:bottom-6" aria-hidden>
        <span className="text-[0.58rem] uppercase tracking-[0.5em] text-ivory/60">{t("opening.scroll")}</span>
        <span className="relative block h-7 w-px overflow-hidden bg-ivory/15">
          <span className="absolute inset-x-0 top-0 h-1/2 bg-gold-light [animation:hb-hint_2.2s_ease-in-out_infinite]" />
        </span>
      </div>

      <button onClick={skip} className="absolute right-5 top-5 text-[0.62rem] uppercase tracking-[0.4em] text-ivory/45 transition hover:text-gold-light md:right-8 md:top-7">
        {t("opening.skip")}
      </button>
    </div>
  );
}

/** For devices without WebGL: the cloth slides up with a rolled edge drawn in CSS. */
function FallbackCloth({ progress }: { progress: { current: Progress } }) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const tick = () => {
      if (el.current) el.current.style.transform = `translate3d(0, ${-progress.current.value * 104}%, 0)`;
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [progress]);
  const o4 = assetFile("O4");
  const o2 = assetFile("O2");
  return (
    <div ref={el} className="absolute inset-0 will-change-transform">
      {o4 ? (
        <video src={o4.src} poster={o4.poster} className="h-full w-full object-cover object-[50%_35%]" autoPlay muted loop playsInline />
      ) : o2 ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={o2.src} alt="" className="h-full w-full object-cover object-[50%_35%]" />
      ) : (
        <div className="h-full w-full bg-[radial-gradient(ellipse_at_50%_45%,#14593f,#0b3a29_55%,#04170f)]" />
      )}
      <div className="absolute inset-x-0 -bottom-6 h-12 rounded-[50%] bg-[linear-gradient(180deg,#0f4a33,#031a10)] shadow-[0_18px_30px_rgba(0,0,0,0.6)]" />
    </div>
  );
}
