"use client";

import { View, OrthographicCamera } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { useExperience } from "@/lib/experience";
import { useT } from "@/lib/i18n";
import { getLenis } from "@/components/providers/Providers";
import { GLSL_COVER, GLSL_FILM, GLSL_NOISE, getVideo, playWhen } from "@/components/three/media";
import Thoranam from "@/components/culture/Thoranam";

/* ---------------------------- the film ---------------------------- */

type Clip = { src: string; title: string; sub: string; dur: number };
const WIDE: Clip[] = [
  { src: "/media/v/temple-entrance.mp4", title: "The Temple Gate", sub: "Where every weave begins", dur: 6.5 },
  { src: "/media/v/bride-garden.mp4", title: "The Kanchi Bride", sub: "Pure mulberry silk, gold zari", dur: 5.2 },
  { src: "/media/v/bride-jewel.mp4", title: "Temple Jewellery", sub: "Silk that carries the gold", dur: 6 },
  { src: "/media/v/bride-walk.mp4", title: "The Muhurtham", sub: "Heirlooms for the day", dur: 5.6 },
];
const TALL: Clip[] = [
  { src: "/media/v/kanchi-vertical.mp4", title: "The Kanchi Pattu", sub: "Woven in the temple town", dur: 4.8 },
  { src: "/media/v/temple-entrance.mp4", title: "The Temple Gate", sub: "Where every weave begins", dur: 6.5 },
  { src: "/media/v/bride-jewel.mp4", title: "Temple Jewellery", sub: "Silk that carries the gold", dur: 6 },
  { src: "/media/v/bride-garden.mp4", title: "The Kanchi Bride", sub: "Pure mulberry silk, gold zari", dur: 5.2 },
];
const TRANS = 1.5;

const vert = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
const frag = /* glsl */ `
  uniform sampler2D uA;
  uniform sampler2D uB;
  uniform vec2 uResA;
  uniform vec2 uResB;
  uniform vec2 uSize;
  uniform float uMix;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uIntro;
  varying vec2 vUv;
  ${GLSL_COVER}
  ${GLSL_NOISE}
  ${GLSL_FILM}
  void main() {
    vec2 uv = vUv;
    float zoom = 1.06 - uIntro * 0.04;
    vec2 p = (uv - 0.5) / zoom + 0.5 + uMouse * 0.012;
    // silk-fold wipe: a diagonal front bent by fabric-like noise
    float n = fbm(uv * vec2(2.2, 3.0) + vec2(uTime * 0.05, 0.0));
    float front = uv.x * 0.7 + (1.0 - uv.y) * 0.3 + (n - 0.5) * 0.55;
    float m = 1.0 - smoothstep(uMix * 1.6 - 0.35, uMix * 1.6 - 0.05, front);
    float fold = sin(clamp((front - (uMix * 1.6 - 0.2)) * 18.0, -3.14, 3.14)) * (1.0 - abs(uMix - 0.5) * 2.0);
    vec2 pa = p + vec2(fold * 0.012, fold * 0.02) * (1.0 - m);
    vec2 pb = p - vec2(fold * 0.012, fold * 0.02) * m;
    vec3 a = texture2D(uA, coverUv(pa, uSize, uResA)).rgb;
    vec3 b = texture2D(uB, coverUv(pb, uSize, uResB)).rgb;
    vec3 c = mix(a, b, m);
    float edge = exp(-pow((front - (uMix * 1.6 - 0.2)) * 14.0, 2.0)) * (1.0 - abs(uMix - 0.5) * 2.0);
    c += vec3(1.0, 0.78, 0.4) * edge * 0.35;
    float l = dot(c, vec3(0.299, 0.587, 0.114));
    c = mix(c * vec3(0.86, 0.8, 0.78), c * vec3(1.08, 1.0, 0.86), smoothstep(0.15, 0.8, l));
    c = film(c, uv, uTime, 0.04, 0.55);
    c *= smoothstep(0.0, 0.35, uIntro);
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }
`;

type FilmState = { idx: number; t: number; trans: number; to: number };

function Film({ clips, intro, onClip, jump }: { clips: Clip[]; intro: { current: number }; onClip: (i: number) => void; jump: { current: number | null } }) {
  const { size } = useThree();
  const viewport = { width: size.width, height: size.height };
  const entries = useMemo(() => clips.map((c) => getVideo(c.src, { autoplay: false, loop: true })), [clips]);
  const state = useRef<FilmState>({ idx: 0, t: 0, trans: -1, to: 0 });
  const mouse = useRef(new THREE.Vector2());
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vert,
        fragmentShader: frag,
        toneMapped: false,
        uniforms: {
          uA: { value: entries[0].texture },
          uB: { value: entries[1 % entries.length].texture },
          uResA: { value: new THREE.Vector2(16, 9) },
          uResB: { value: new THREE.Vector2(16, 9) },
          uSize: { value: new THREE.Vector2(1, 1) },
          uMix: { value: 0 },
          uTime: { value: 0 },
          uMouse: { value: new THREE.Vector2() },
          uIntro: { value: 0 },
        },
      }),
    [entries],
  );

  useEffect(() => {
    entries[0].video.currentTime = 0;
    entries[0].video.play().catch(() => {});
    const onMove = (e: PointerEvent) => mouse.current.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    window.addEventListener("pointermove", onMove);
    return () => {
      window.removeEventListener("pointermove", onMove);
      entries.forEach((e) => e.video.pause());
    };
  }, [entries]);

  useFrame((s, dt) => {
    const st = state.current;
    const u = mat.uniforms;
    const n = clips.length;
    const step = Math.min(dt, 0.1);
    u.uSize.value.set(viewport.width, viewport.height);
    u.uTime.value = s.clock.elapsedTime;
    u.uIntro.value = intro.current;
    u.uMouse.value.lerp(mouse.current, 0.05);
    const res = (i: number, out: THREE.Vector2) => {
      const v = entries[i].video;
      if (v.videoWidth) out.set(v.videoWidth, v.videoHeight);
    };
    // the film rests while you are further down the page
    const onScreen = window.scrollY < window.innerHeight * 1.1;
    playWhen(entries[st.idx].video, onScreen);
    if (!onScreen) return;
    st.t += step;
    const startTrans = (to: number) => {
      const next = entries[to];
      next.video.currentTime = 0;
      next.video.play().catch(() => {});
      u.uB.value = next.texture;
      res(to, u.uResB.value);
      st.trans = 0;
      st.to = to;
      onClip(to);
    };
    if (jump.current !== null && st.trans < 0) {
      if (jump.current !== st.idx) startTrans(jump.current);
      jump.current = null;
    }
    if (st.trans < 0 && st.t > clips[st.idx].dur - TRANS) startTrans((st.idx + 1) % n);
    if (st.trans >= 0) {
      st.trans += step / TRANS;
      const k = Math.min(1, st.trans);
      u.uMix.value = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      if (k >= 1) {
        if (st.to !== st.idx) entries[st.idx].video.pause();
        st.idx = st.to;
        st.t = TRANS;
        st.trans = -1;
        u.uA.value = entries[st.idx].texture;
        u.uMix.value = 0;
      }
    }
    res(st.idx, u.uResA.value);
    if (st.trans >= 0) res(st.to, u.uResB.value);
  });

  return (
    <>
      <OrthographicCamera makeDefault position={[0, 0, 5]} />
      <mesh material={mat}>
        <planeGeometry args={[viewport.width, viewport.height]} />
      </mesh>
      <GoldDust />
    </>
  );
}

/** Slow gold dust caught in the light, drifting in front of the film. */
function GoldDust({ count = 160 }: { count?: number }) {
  const { size } = useThree();
  const viewport = { width: size.width, height: size.height };
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const p = new Float32Array(count * 3);
    const s = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      p.set([(Math.random() - 0.5) * viewport.width, (Math.random() - 0.5) * viewport.height, 1], i * 3);
      s[i] = Math.random();
    }
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(s, 1));
    return g;
  }, [count, viewport.width, viewport.height]);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uTime: { value: 0 }, uH: { value: 1 }, uW: { value: 1 }, uPx: { value: 1 } },
        vertexShader: /* glsl */ `
          attribute float aSeed; uniform float uTime; uniform float uH; uniform float uW; uniform float uPx; varying float vA;
          void main() {
            vec3 p = position;
            p.y = mod(p.y + uTime * (0.01 + aSeed * 0.025) * uH + uH * 0.5, uH) - uH * 0.5;
            p.x += sin(uTime * 0.3 + aSeed * 30.0) * uW * 0.01;
            vA = (0.35 + 0.65 * (sin(uTime * (0.6 + aSeed) + aSeed * 20.0) * 0.5 + 0.5)) * smoothstep(0.0, 0.3, aSeed);
            gl_PointSize = uPx * (1.0 + aSeed * 3.0);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }`,
        fragmentShader: /* glsl */ `
          varying float vA;
          void main() { float d = length(gl_PointCoord - 0.5); float a = exp(-d * d * 18.0) * vA; gl_FragColor = vec4(vec3(1.0, 0.82, 0.48) * a, a); }`,
      }),
    [],
  );
  useFrame((s) => {
    mat.uniforms.uTime.value = s.clock.elapsedTime;
    mat.uniforms.uH.value = viewport.height;
    mat.uniforms.uW.value = viewport.width;
    mat.uniforms.uPx.value = s.gl.getPixelRatio() * 2.2;
  });
  return <points geometry={geo} material={mat} />;
}

/* ---------------------------- DOM ---------------------------- */

export default function Hero() {
  const t = useT();
  const openingDone = useExperience((s) => s.openingDone);
  const tier = useExperience((s) => s.tier);
  const intro = useRef(1);
  const jump = useRef<number | null>(null);
  const root = useRef<HTMLElement>(null);
  const [clip, setClip] = useState(0);
  const [tall, setTall] = useState(false);
  useEffect(() => {
    const m = matchMedia("(max-aspect-ratio: 4/5)");
    const on = () => setTall(m.matches);
    on();
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  const clips = tall ? TALL : WIDE;

  useEffect(() => {
    if (!root.current || !openingDone) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".hero-line > span", { yPercent: 115 }, { yPercent: 0, duration: 1.5, ease: "expo.out", stagger: 0.12, delay: 0.25 });
      gsap.fromTo(".hero-fade", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1.2, ease: "power2.out", stagger: 0.1, delay: 0.8 });
      gsap.to(".hero-veil", { opacity: 0.85, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
      gsap.to(".hero-copy", { yPercent: -25, opacity: 0, ease: "none", scrollTrigger: { trigger: root.current, start: "30% top", end: "bottom top", scrub: true } });
    }, root);
    return () => ctx.revert();
  }, [openingDone]);

  return (
    <section ref={root} id="top" className="relative h-[100svh] min-h-[620px] overflow-hidden bg-black">
      <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${clips[0].src.replace(".mp4", ".jpg")})` }} />
      {tier > 0 ? (
        <View className="absolute inset-0">
          <Film key={tall ? "t" : "w"} clips={clips} intro={intro} onClip={setClip} jump={jump} />
        </View>
      ) : (
        <video className="absolute inset-0 h-full w-full object-cover" src={clips[0].src} autoPlay muted loop playsInline />
      )}
      <div className="hero-veil pointer-events-none absolute inset-0 z-[6] bg-black opacity-0" />
      <div className="absolute inset-x-0 top-14 md:top-[4.5rem]">
        <Thoranam count={tall ? 13 : 27} />
      </div>
      <div className="pointer-events-none absolute inset-0 z-[6] bg-[linear-gradient(90deg,rgba(10,5,2,0.78)_0%,rgba(10,5,2,0.25)_42%,rgba(10,5,2,0)_65%),linear-gradient(0deg,rgba(10,5,2,0.85)_0%,rgba(10,5,2,0)_38%),linear-gradient(180deg,rgba(10,5,2,0.55)_0%,rgba(10,5,2,0)_18%)]" />

      <div className="hero-copy relative z-10 flex h-full flex-col justify-end px-6 pb-14 md:px-16 md:pb-16">
        <p className="hero-fade mb-6 flex items-center gap-3 text-[0.66rem] uppercase tracking-[0.45em] text-zari-light/90">
          <span className="h-px w-10 bg-zari/70" />
          {t("hero.eyebrow")}
        </p>
        <h1 className="font-display text-[clamp(2.9rem,7.6vw,7.4rem)] font-light leading-[0.94] text-ivory [text-shadow:0_2px_40px_rgba(0,0,0,0.35)]">
          <span className="hero-line block overflow-hidden pb-2">
            <span className="block">{t("hero.title1")}</span>
          </span>
          <span className="hero-line block overflow-hidden pb-3">
            <span className="text-zari-shine block italic">{t("hero.title2")}</span>
          </span>
        </h1>
        <div className="hero-fade mt-9 flex flex-wrap items-end justify-between gap-8">
          <div className="flex flex-wrap items-center gap-6">
            <button
              onClick={() => getLenis()?.scrollTo("#weaves", { duration: 2.2 })}
              className="group pointer-events-auto relative overflow-hidden rounded-full border border-zari/60 bg-black/10 px-8 py-4 text-[0.7rem] uppercase tracking-[0.4em] text-zari-light backdrop-blur-sm transition-colors duration-500 hover:text-ink"
            >
              <span className="absolute inset-0 -translate-y-full bg-zari transition-transform duration-500 ease-[var(--ease-silk)] group-hover:translate-y-0" />
              <span className="relative">{t("hero.cta")}</span>
            </button>
            <span className="hidden text-[0.62rem] uppercase tracking-[0.4em] text-ivory/55 sm:inline">{t("hero.scroll")}</span>
          </div>
          <div className="w-full max-w-sm">
            <div className="mb-3 flex items-baseline justify-between gap-4">
              <span className="font-display text-xl italic text-ivory/90">{clips[clip].title}</span>
              <span className="text-right text-[0.58rem] uppercase tracking-[0.3em] text-ivory/50">{clips[clip].sub}</span>
            </div>
            <div className="flex gap-2">
              {clips.map((c, i) => (
                <button key={c.src + i} onClick={() => (jump.current = i)} className="h-6 flex-1" aria-label={c.title}>
                  <span className="block h-px w-full overflow-hidden bg-ivory/25">
                    <span
                      key={i === clip ? `on-${clip}` : "off"}
                      className={`block h-full bg-zari-light ${i === clip ? "animate-[hb-progress_linear_forwards]" : i < clip ? "w-full" : "w-0"}`}
                      style={i === clip ? { animationDuration: `${c.dur}s` } : undefined}
                    />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
