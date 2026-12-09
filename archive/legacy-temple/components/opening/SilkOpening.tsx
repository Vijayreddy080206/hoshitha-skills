"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { templeEmblemDetailed } from "@/lib/motifs";
import { OPENING_KEY, useExperience } from "@/lib/experience";
import { useT } from "@/lib/i18n";
import { GLSL_COVER, GLSL_FILM, getVideo } from "@/components/three/media";

/* ------------------------------------------------------------------ *
 *  The opening. A real emerald silk, filmed, breathing on screen.
 *  A temple is embroidered onto it in zari, stitch by stitch, the
 *  thread riding the folds of the cloth. Light sweeps across the gold,
 *  then the silk rolls up from the hem like a temple curtain.
 * ------------------------------------------------------------------ */

const SILK = "/media/v/silk.mp4";
const SILK_POSTER = "/media/v/silk.jpg";
const T = { stitchStart: 0.35, stitchDur: 3.0, textStart: 3.0, textDur: 1.0, sweep1: 3.4, autoUnveil: 6.2, rollDur: 2.4 };

type Timeline = { t: number; unveilAt: number | null; done: boolean; paused?: boolean };

const vert = /* glsl */ `
  uniform float uRoll;
  uniform vec2 uSize;
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vPosW;
  varying vec3 vN;
  varying float vShade;
  varying float vWrapped;

  vec3 deform(vec2 uv, out float shade, out float wrapped) {
    vec3 p = vec3((uv.x - 0.5) * uSize.x, (uv.y - 0.5) * uSize.y, 0.0);
    p.z += sin(uv.x * 3.0 + uTime * 0.4) * sin(uv.y * 2.0 - uTime * 0.3) * 0.006;
    float R = uSize.y * 0.042;
    float front = mix(-uSize.y * 0.5 - R * 0.2, uSize.y * 0.5 + R * 16.0, uRoll);
    shade = 1.0;
    wrapped = 0.0;
    if (p.y < front) {
      float dist = front - p.y;
      float r = max(R * 0.45, R - dist * 0.01);
      float a = dist / r;
      p.y = front - r * sin(a);
      p.z = r * (1.0 - cos(a));
      shade = 0.62 + 0.38 * (0.5 + 0.5 * cos(a));
      shade = mix(1.0, shade, clamp(a / 1.2, 0.0, 1.0));
      wrapped = clamp(a / 0.6, 0.0, 1.0);
    }
    p.y += smoothstep(0.7, 1.0, uRoll) * uSize.y * 0.25;
    return p;
  }

  void main() {
    vUv = uv;
    float s, w, s1, w1, s2, w2;
    vec3 p = deform(uv, s, w);
    vec3 px = deform(uv + vec2(0.003, 0.0), s1, w1);
    vec3 py = deform(uv + vec2(0.0, 0.003), s2, w2);
    vN = normalize(cross(px - p, py - p));
    vShade = s;
    vWrapped = w;
    vec4 wp = modelMatrix * vec4(p, 1.0);
    vPosW = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const frag = /* glsl */ `
  uniform sampler2D uVideo;
  uniform sampler2D uPoster;
  uniform float uVideoReady;
  uniform vec2 uVideoRes;
  uniform sampler2D uTex;
  uniform vec2 uTexel;
  uniform vec2 uSize;
  uniform float uTime;
  uniform vec3 uNeedle;
  uniform float uSweep;
  uniform float uFade;
  varying vec2 vUv;
  varying vec3 vPosW;
  varying vec3 vN;
  varying float vShade;
  varying float vWrapped;
  ${GLSL_COVER}
  ${GLSL_FILM}

  vec3 silkAt(vec2 uv) {
    vec2 c = coverUv(uv, uSize, uVideoRes);
    vec3 a = texture2D(uPoster, c).rgb;
    vec3 b = texture2D(uVideo, c).rgb;
    return mix(a, b, uVideoReady);
  }
  float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }

  void main() {
    vec2 uv = vUv;
    vec3 silk = silkAt(uv);
    silk = pow(silk, vec3(1.55)) * vec3(0.62, 0.82, 0.66);
    float L = luma(silk);

    // the zari follows the folds: offset by the silk's light gradient
    float e = 0.004;
    float gx = luma(silkAt(uv + vec2(e, 0.0))) - luma(silkAt(uv - vec2(e, 0.0)));
    float gy = luma(silkAt(uv + vec2(0.0, e))) - luma(silkAt(uv - vec2(0.0, e)));
    vec2 eUv = uv + vec2(gx, gy) * 0.05;

    vec4 emb = texture2D(uTex, eUv);
    float shadow = texture2D(uTex, eUv + vec2(uTexel.x * 1.5, -uTexel.y * 2.5)).a;
    silk *= 1.0 - shadow * 0.45 * (1.0 - emb.a);

    float aL = texture2D(uTex, eUv - vec2(uTexel.x, 0.0)).a;
    float aR = texture2D(uTex, eUv + vec2(uTexel.x, 0.0)).a;
    float ridge = clamp(1.0 - abs(aL - aR) * 2.0, 0.0, 1.0);
    vec3 gold = emb.rgb * (0.55 + 4.0 * L) * (0.75 + 0.25 * ridge);
    float d = dot(uv - 0.5, normalize(vec2(1.0, 0.55)));
    float band = exp(-pow((d - uSweep) * 7.0, 2.0));
    gold += emb.rgb * band * 1.6 + vec3(1.0, 0.9, 0.65) * band * 0.25 * emb.a;
    float g = fract(sin(dot(floor(uv * vec2(700.0, 420.0)), vec2(12.9898, 78.233))) * 43758.5453);
    gold += vec3(1.0, 0.92, 0.7) * step(0.985, g) * pow(max(0.0, sin(uTime * (2.0 + g * 5.0) + g * 60.0)), 12.0) * 1.6 * emb.a;

    vec3 col = mix(silk, gold, emb.a);

    float nd = distance(uv * vec2(uSize.x / uSize.y, 1.0), uNeedle.xy * vec2(uSize.x / uSize.y, 1.0));
    col += vec3(1.0, 0.85, 0.5) * (exp(-nd * 260.0) * 2.2 + exp(-nd * 45.0) * 0.18) * uNeedle.z;

    if (!gl_FrontFacing) col = silk * 0.45;
    vec3 N = normalize(vN);
    float spec = pow(max(dot(reflect(normalize(vPosW - cameraPosition), N), normalize(vec3(-0.3, 0.8, 0.6))), 0.0), 30.0);
    col += vec3(0.25, 0.4, 0.3) * spec * vWrapped;
    col *= vShade;

    col = film(col, uv, uTime, 0.025, 0.35);
    gl_FragColor = vec4(col, uFade);
    #include <colorspace_fragment>
  }
`;

/* ---------------- embroidery texture (2D canvas) ---------------- */

const capsFont = () => getComputedStyle(document.documentElement).getPropertyValue("--font-marcellus").trim() || "serif";

function makeStitcher(aspect: number) {
  const MAX = window.innerWidth < 700 ? 1600 : 2400;
  const W = aspect >= 1 ? MAX : Math.round(MAX * aspect);
  const H = aspect >= 1 ? Math.round(MAX / aspect) : MAX;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  const paths = templeEmblemDetailed();
  const scale = Math.min(W * (aspect < 1 ? 1.0 : 0.66), H * 0.8) / 1000;
  const ox = W / 2 - 500 * scale;
  const oy = H * 0.42 - 500 * scale;

  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("style", "position:absolute;width:0;height:0;visibility:hidden");
  document.body.appendChild(svg);
  const els = paths.map((d) => {
    const el = document.createElementNS(svgNS, "path");
    el.setAttribute("d", d);
    svg.appendChild(el);
    return el;
  });
  const lens = els.map((el) => el.getTotalLength());
  const p2d = paths.map((d) => new Path2D(d));

  const done = document.createElement("canvas");
  done.width = W;
  done.height = H;
  const dctx = done.getContext("2d")!;
  dctx.setTransform(scale, 0, 0, scale, ox, oy);
  dctx.lineCap = "round";
  dctx.lineJoin = "round";
  const gw = 1.9 / Math.max(scale, 0.5);
  const grad = dctx.createLinearGradient(0, 0, 1000, 1000);
  grad.addColorStop(0, "#e9c77a");
  grad.addColorStop(0.3, "#b8862f");
  grad.addColorStop(0.5, "#f7e2a6");
  grad.addColorStop(0.75, "#a87526");
  grad.addColorStop(1, "#e6c072");
  for (const p of p2d) {
    dctx.strokeStyle = grad;
    dctx.lineWidth = gw;
    dctx.setLineDash([]);
    dctx.stroke(p);
    dctx.strokeStyle = "rgba(255,244,210,0.75)";
    dctx.lineWidth = gw * 0.42;
    dctx.setLineDash([gw * 1.3, gw * 0.9]);
    dctx.stroke(p);
  }
  dctx.setLineDash([]);

  const n = paths.length;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  const drawText = (alpha: number) => {
    if (alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    const big = Math.round(Math.min(W * 0.075, H * (aspect < 1 ? 0.04 : 0.058)));
    const small = Math.round(big * 0.3);
    const y = oy + 870 * scale;
    const spaced = (txt: string, size: number, spacing: number, yy: number) => {
      ctx.font = `${size}px ${capsFont()}`;
      const widths = [...txt].map((c) => ctx.measureText(c).width);
      const total = widths.reduce((a, b) => a + b, 0) + spacing * (txt.length - 1);
      let x = W / 2 - total / 2;
      const g = ctx.createLinearGradient(W / 2 - total / 2, 0, W / 2 + total / 2, 0);
      g.addColorStop(0, "#b8862f");
      g.addColorStop(0.5, "#f7e2a6");
      g.addColorStop(1, "#b8862f");
      ctx.fillStyle = g;
      [...txt].forEach((c, i) => {
        ctx.fillText(c, x, yy);
        x += widths[i] + spacing;
      });
    };
    ctx.textBaseline = "middle";
    spaced("HOSHITHA", big, big * 0.42, y);
    spaced("BOUTIQUE", small, small * 1.0, y + big * 0.95);
    ctx.restore();
  };

  const draw = (stitch: number, text: number): [number, number] | null => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, W, H);
    ctx.setTransform(scale, 0, 0, scale, ox, oy);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = gw * 2.4;
    let needle: [number, number] | null = null;
    for (let i = 0; i < n; i++) {
      const start = (i / n) * 0.82;
      const pi = Math.min(1, Math.max(0, (stitch - start) / 0.18));
      if (pi <= 0) continue;
      const L = lens[i];
      if (pi >= 1) ctx.setLineDash([]);
      else {
        ctx.setLineDash([L * pi, L * 2]);
        const pt = els[i].getPointAtLength(L * pi);
        needle = [(pt.x * scale + ox) / W, 1 - (pt.y * scale + oy) / H];
      }
      ctx.stroke(p2d[i]);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "source-in";
    ctx.drawImage(done, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    drawText(text);
    texture.needsUpdate = true;
    return needle;
  };

  return { canvas, texture, draw, dispose: () => svg.remove() };
}

/* ---------------- scene ---------------- */

function Cloth({ tl, onFinish, onUnveil }: { tl: { current: Timeline }; onFinish: () => void; onUnveil: () => void }) {
  const { viewport, size, camera } = useThree();
  const aspect = size.width / size.height;
  const stitcher = useMemo(() => makeStitcher(aspect), [aspect]);
  useEffect(() => () => stitcher.dispose(), [stitcher]);
  const silk = useMemo(() => getVideo(SILK), []);
  const poster = useMemo(() => {
    const t = new THREE.TextureLoader().load(SILK_POSTER);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);

  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vert,
        fragmentShader: frag,
        side: THREE.DoubleSide,
        transparent: true,
        toneMapped: false,
        uniforms: {
          uTime: { value: 0 },
          uRoll: { value: 0 },
          uSize: { value: new THREE.Vector2(1, 1) },
          uVideo: { value: silk.texture },
          uPoster: { value: poster },
          uVideoReady: { value: 0 },
          uVideoRes: { value: new THREE.Vector2(1920, 1080) },
          uTex: { value: stitcher.texture },
          uTexel: { value: new THREE.Vector2(1 / stitcher.canvas.width, 1 / stitcher.canvas.height) },
          uNeedle: { value: new THREE.Vector3(0, 0, 0) },
          uSweep: { value: -2 },
          uFade: { value: 1 },
        },
      }),
    [stitcher, silk, poster],
  );

  const vp = viewport.getCurrentViewport(camera, [0, 0, 0]);
  const w = vp.width * 1.02;
  const h = vp.height * 1.02;
  mat.uniforms.uSize.value.set(w, h);

  useFrame((_, dt) => {
    const s = tl.current;
    if (!s.paused) s.t += Math.min(dt, 1 / 30);
    const u = mat.uniforms;
    u.uTime.value = s.t;
    const v = silk.video;
    if (v.readyState >= 2) {
      u.uVideoReady.value = Math.min(1, u.uVideoReady.value + dt * 2);
      if (v.videoWidth) u.uVideoRes.value.set(v.videoWidth, v.videoHeight);
    }

    const stitch = Math.min(1, Math.max(0, (s.t - T.stitchStart) / T.stitchDur));
    const text = Math.min(1, Math.max(0, (s.t - T.textStart) / T.textDur));
    const st = s.t - T.sweep1;
    u.uSweep.value = st < 0 ? -2 : -1.2 + ((st % 4) / 1.6) * 2.6;

    if (s.unveilAt === null && s.t > T.autoUnveil) {
      s.unveilAt = s.t;
      onUnveil();
    }
    if (s.unveilAt === null || s.t - s.unveilAt < 0.05) {
      const needle = stitcher.draw(stitch, text);
      if (needle) u.uNeedle.value.set(needle[0], needle[1], 1);
      else u.uNeedle.value.z *= 0.9;
    } else u.uNeedle.value.z = 0;

    if (s.unveilAt !== null) {
      const k = Math.min(1, (s.t - s.unveilAt) / T.rollDur);
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      u.uRoll.value = e;
      u.uFade.value = 1 - Math.max(0, (k - 0.88) / 0.12);
      if (k >= 1 && !s.done) {
        s.done = true;
        onFinish();
      }
    }
  });

  return (
    <mesh material={mat}>
      <planeGeometry args={[w, h, 2, 260]} />
    </mesh>
  );
}

export default function SilkOpening() {
  const t = useT();
  const setDone = useExperience((s) => s.setOpeningDone);
  const [mounted, setMounted] = useState<"pending" | "play" | "skip">("pending");
  const [gone, setGone] = useState(false);
  const [hint, setHint] = useState(false);
  const [rolling, setRolling] = useState(false);
  const tl = useRef<Timeline>({ t: 0, unveilAt: null, done: false });

  useEffect(() => {
    if (process.env.NODE_ENV !== "production") (window as unknown as { __hbOpening: Timeline }).__hbOpening = tl.current;
  }, []);

  useEffect(() => {
    if (document.documentElement.classList.contains("hb-skip-opening")) {
      setMounted("skip");
      setDone();
      return;
    }
    const silk = getVideo(SILK);
    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      setMounted("play");
    };
    Promise.all([
      document.fonts?.load(`64px ${capsFont()}`),
      new Promise((r) => (silk.video.readyState >= 2 ? r(0) : silk.video.addEventListener("canplay", r, { once: true }))),
    ]).finally(start);
    const cap = setTimeout(start, 1600);
    return () => clearTimeout(cap);
  }, [setDone]);

  useEffect(() => {
    if (mounted !== "play") return;
    const h = setTimeout(() => setHint(true), (T.textStart + 0.8) * 1000);
    return () => clearTimeout(h);
  }, [mounted]);

  const unveil = () => {
    const s = tl.current;
    if (s.unveilAt !== null) return;
    if (s.t < T.textStart + T.textDur) s.t = T.textStart + T.textDur;
    s.unveilAt = s.t;
    setRolling(true);
  };

  useEffect(() => {
    if (mounted !== "play") return;
    const onWheel = () => unveil();
    const onKey = (e: KeyboardEvent) => {
      if (["Enter", " ", "ArrowDown", "PageDown", "Escape"].includes(e.key)) unveil();
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
    };
  }, [mounted]);

  const finish = () => {
    try {
      sessionStorage.setItem(OPENING_KEY, "1");
    } catch {}
    document.documentElement.classList.remove("hb-locked");
    setDone();
    getVideo(SILK, { autoplay: false }).video.pause();
    setTimeout(() => setGone(true), 60);
  };

  if (gone || mounted === "skip") return null;

  return (
    <div
      className="hb-opening fixed inset-0 z-[100] bg-cover bg-center"
      style={{ backgroundImage: rolling ? "none" : `url(${SILK_POSTER})`, backgroundColor: rolling ? "transparent" : "#04160d" }}
      onClick={unveil}
      role="dialog"
      aria-label="Hoshitha Boutique — opening"
    >
      {mounted === "play" && (
        <Canvas
          dpr={[1, 2]}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          camera={{ fov: 30, position: [0, 0, 3.6] }}
          onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
          style={{ position: "absolute", inset: 0 }}
        >
          <Cloth tl={tl} onFinish={finish} onUnveil={() => setRolling(true)} />
        </Canvas>
      )}
      <div className={`pointer-events-none absolute inset-x-0 bottom-10 flex flex-col items-center gap-3 text-[0.68rem] tracking-[0.55em] text-zari-light/85 transition-opacity duration-1000 ${hint && !rolling ? "opacity-100" : "opacity-0"}`}>
        <span className="font-display-caps uppercase">{t("opening.unveil")}</span>
        <span className="h-10 w-px animate-pulse bg-gradient-to-b from-zari to-transparent" />
      </div>
      <button
        onClick={(e) => {
          e.stopPropagation();
          unveil();
        }}
        className={`absolute right-6 top-6 rounded-full border border-zari/40 bg-black/10 px-4 py-1.5 text-[0.62rem] uppercase tracking-[0.35em] text-zari-light/85 backdrop-blur-sm transition hover:border-zari hover:text-zari-light ${rolling ? "opacity-0" : ""}`}
      >
        {t("opening.skip")}
      </button>
    </div>
  );
}
