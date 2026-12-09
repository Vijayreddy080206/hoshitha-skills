"use client";

import { PerspectiveCamera } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import ScreenPlane, { trackRes } from "@/components/three/ScreenPlane";
import { useImageTexture, useVideoTexture, GLSL_COVER, playWhen } from "@/components/three/media";

type P = { progress: { current: number }; active?: { current: boolean } };

/* ------------------------------------------------------------------ *
 *  Kanchipuram — a real gopuram, revealed tier by tier from the ground
 *  up as you scroll, behind a stepped temple-tower edge lined in zari.
 * ------------------------------------------------------------------ */
export function KanchiGopuramReal({ progress, active }: P) {
  const { texture, video } = useVideoTexture("/media/v/gopuram.mp4");
  const uniforms = useMemo(() => ({ uVid: { value: texture }, uRes: { value: new THREE.Vector2(16, 9) } }), [texture]);
  return (
    <ScreenPlane
      progress={progress}
      uniforms={uniforms}
      onFrame={(u) => {
        trackRes(texture, u.uRes.value as THREE.Vector2);
        playWhen(video, active?.current ?? true);
      }}
      fragment={/* glsl */ `
        uniform sampler2D uVid; uniform vec2 uRes;
        void main() {
          vec2 uv = vUv;
          float p = clamp(uProgress * 1.35, 0.0, 1.0);
          float zoom = mix(1.22, 1.02, p);
          vec2 q = (uv - 0.5) / zoom + 0.5 + uMouse * 0.01;
          vec3 c = texture2D(uVid, coverUv(q, uSize, uRes)).rgb;
          // warm the white gopuram into sandstone and gold
          float l = dot(c, vec3(0.3, 0.59, 0.11));
          c = mix(c, vec3(l) * vec3(1.15, 0.9, 0.62), 0.5);
          c = pow(c, vec3(1.45)) * 1.12;
          // stepped tier front rising from the ground
          float tiers = 9.0;
          float h = p * 1.12;
          float step_ = floor(h * tiers) / tiers;
          float within = fract(h * tiers);
          float teeth = abs(fract(uv.x * 18.0) - 0.5) * 2.0;
          float front = step_ + within / tiers * (0.4 + 0.6 * teeth);
          float m = 1.0 - smoothstep(front - 0.004, front + 0.004, uv.y);
          float edge = exp(-pow((uv.y - front) * 240.0, 2.0)) * step(0.001, p) * (1.0 - step(0.999, p));
          c = film(c, uv, uTime, 0.035, 0.6);
          vec3 gold = vec3(1.0, 0.78, 0.38);
          gl_FragColor = vec4(c + gold * edge * 1.5, max(m, edge));
          #include <colorspace_fragment>
        }
      `}
    />
  );
}

/* ------------------------------------------------------------------ *
 *  Mysore — the real palace at night. It starts dark; as you scroll
 *  its bulbs switch on from the ground up and the centre out, with a glow.
 * ------------------------------------------------------------------ */
export function MysorePalaceReal({ progress }: P) {
  const { texture } = useImageTexture("/media/img/pl-mysore-night.jpg");
  const uniforms = useMemo(() => ({ uImg: { value: texture }, uRes: { value: new THREE.Vector2(3, 2) } }), [texture]);
  return (
    <ScreenPlane
      progress={progress}
      uniforms={uniforms}
      onFrame={(u) => trackRes(texture, u.uRes.value as THREE.Vector2)}
      fragment={/* glsl */ `
        uniform sampler2D uImg; uniform vec2 uRes;
        vec3 img(vec2 q) { return texture2D(uImg, coverUv(q, uSize, uRes)).rgb; }
        void main() {
          vec2 uv = vUv;
          float p = clamp((uProgress - 0.06) / 0.72, 0.0, 1.0);
          vec2 q = (uv - 0.5) / mix(1.12, 1.0, p) + 0.5 + vec2(0.0, 0.03) + uMouse * 0.008;
          vec3 c = img(q);
          float l = dot(c, vec3(0.3, 0.59, 0.11));
          float bulbs = smoothstep(0.4, 0.85, l) * smoothstep(-0.05, 0.12, c.r - c.b);
          // the lighting front: from the ground up and centre out, with a little randomness per bulb
          float r = (1.0 - uv.y) * -0.75 + abs(uv.x - 0.5) * 0.9 + 0.75;
          float n = hash12(floor(q * vec2(260.0, 170.0)));
          float lit = 1.0 - smoothstep(p * 1.9 - 0.25, p * 1.9 - 0.1, r + n * 0.2);
          vec3 night = c * vec3(0.07, 0.08, 0.16) + vec3(0.004, 0.006, 0.03);
          night += vec3(0.25, 0.2, 0.12) * bulbs * 0.08;
          vec3 on = c * (1.0 + bulbs * 0.25);
          vec3 col = mix(night, on, lit);
          // glow around lit bulbs
          vec3 glow = vec3(0.0);
          for (int i = 0; i < 8; i++) {
            float a = float(i) * 0.785;
            vec2 o = vec2(cos(a), sin(a)) * vec2(0.008, 0.012);
            vec3 s = img(q + o);
            glow += s * smoothstep(0.5, 0.9, dot(s, vec3(0.3, 0.59, 0.11)));
          }
          col += glow / 8.0 * vec3(1.0, 0.78, 0.45) * 0.9 * lit;
          // stars in the unlit sky
          float st = step(0.996, hash12(floor(uv * uSize * 140.0))) * (0.5 + 0.5 * sin(uTime * 2.0 + uv.x * 90.0));
          col += vec3(0.7, 0.75, 1.0) * st * (1.0 - lit) * smoothstep(0.55, 0.9, uv.y) * 0.6;
          col = film(col, uv, uTime, 0.03, 0.55);
          gl_FragColor = vec4(col, 1.0);
          #include <colorspace_fragment>
        }
      `}
    />
  );
}

/* ------------------------------------------------------------------ *
 *  Everyday — a real handloom at work, revealed thread by thread.
 *  Each warp thread drops into place at its own moment, ikat-style.
 * ------------------------------------------------------------------ */
export function LoomReal({ progress, active }: P) {
  const { texture, video } = useVideoTexture("/media/v/handloom.mp4");
  const uniforms = useMemo(() => ({ uVid: { value: texture }, uRes: { value: new THREE.Vector2(16, 9) } }), [texture]);
  return (
    <ScreenPlane
      progress={progress}
      uniforms={uniforms}
      onFrame={(u) => {
        trackRes(texture, u.uRes.value as THREE.Vector2);
        playWhen(video, active?.current ?? true);
      }}
      fragment={/* glsl */ `
        uniform sampler2D uVid; uniform vec2 uRes;
        void main() {
          vec2 uv = vUv;
          float p = clamp(uProgress * 1.4, 0.0, 1.0);
          float N = 90.0;
          float col = floor(uv.x * N);
          float delay = hash12(vec2(col, 3.0));
          float k = clamp((p - delay * 0.45) / 0.55, 0.0, 1.0);
          k = 1.0 - pow(1.0 - k, 3.0);
          float shown = smoothstep(1.0 - k - 0.02, 1.0 - k + 0.02, uv.y + (hash12(vec2(col, 9.0)) - 0.5) * 0.03);
          vec2 q = (uv - 0.5) / 1.04 + 0.5;
          q.y += (1.0 - k) * 0.25;
          vec3 c = texture2D(uVid, coverUv(q, uSize, uRes)).rgb;
          // the round body of each thread
          float w = fract(uv.x * N);
          c *= 0.82 + 0.18 * sin(w * 3.14159) * (1.0 - p * 0.7) + 0.18 * p * 0.7;
          c = film(c, uv, uTime, 0.03, 0.35);
          gl_FragColor = vec4(c, shown);
          #include <colorspace_fragment>
        }
      `}
    />
  );
}

/* ------------------------------------------------------------------ *
 *  Dharmavaram — a curved gallery of Lepakshi stone and Dharmavaram
 *  silk that travels along an arc as you scroll and bends with speed.
 * ------------------------------------------------------------------ */
const ARC_VERT = /* glsl */ `
  uniform float uBend;
  uniform float uRadius;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    // wrap the world-space x onto a cylinder facing the camera
    float a = wp.x / uRadius;
    wp.x = sin(a) * uRadius;
    wp.z += (cos(a) - 1.0) * uRadius;
    wp.y += sin(uv.x * 3.14159) * uBend * 0.25;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;
const ARC_FRAG = /* glsl */ `
  uniform sampler2D uImg;
  uniform vec2 uRes;
  uniform vec2 uBox;
  uniform float uHover;
  uniform float uTime;
  varying vec2 vUv;
  ${GLSL_COVER}
  void main() {
    vec2 uv = vUv;
    vec2 q = coverUv((uv - 0.5) / (1.0 + uHover * 0.06) + 0.5, uBox, uRes);
    vec3 c = texture2D(uImg, q).rgb;
    // soft rounded corners
    vec2 d = abs(uv - 0.5) * uBox;
    vec2 r = uBox * 0.5 - 0.06;
    float corner = length(max(d - r, 0.0)) - 0.06;
    float a = 1.0 - smoothstep(0.0, 0.006, corner);
    gl_FragColor = vec4(c, a);
    #include <colorspace_fragment>
  }
`;

function ArcPlane({ src, x, w, h, bend }: { src: string; x: number; w: number; h: number; bend: { current: number } }) {
  const { texture } = useImageTexture(src);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: ARC_VERT,
        fragmentShader: ARC_FRAG,
        transparent: true,
        toneMapped: false,
        uniforms: {
          uImg: { value: texture },
          uRes: { value: new THREE.Vector2(1, 1) },
          uBox: { value: new THREE.Vector2(w, h) },
          uBend: { value: 0 },
          uRadius: { value: 7 },
          uHover: { value: 0 },
          uTime: { value: 0 },
        },
      }),
    [texture, w, h],
  );
  useFrame(() => {
    trackRes(texture, mat.uniforms.uRes.value);
    mat.uniforms.uBend.value = bend.current;
  });
  return (
    <mesh material={mat} position={[x, 0, 0]}>
      <planeGeometry args={[w, h, 32, 8]} />
    </mesh>
  );
}

const LEPAKSHI_STRIP = [
  { src: "/media/img/pl-lepakshi-corridor.jpg", w: 2.2, h: 3.0 },
  { src: "/media/img/p-lepakshi-rani-brocade.jpg", w: 2.0, h: 2.9 },
  { src: "/media/img/pl-lepakshi-carving.jpg", w: 2.3, h: 3.1 },
  { src: "/media/img/p-veerabhadra-ruby-bridal.jpg", w: 2.0, h: 2.8 },
  { src: "/media/img/pl-lepakshi-hall.jpg", w: 3.4, h: 2.4 },
  { src: "/media/img/p-rayala-sky-shot-silk.jpg", w: 2.0, h: 2.9 },
  { src: "/media/img/pl-lepakshi-mandapa.jpg", w: 3.6, h: 2.5 },
];

export function LepakshiGallery({ progress }: P) {
  const group = useRef<THREE.Group>(null);
  const bend = useRef(0);
  const last = useRef(0);
  const sp = useRef(0);
  const { size } = useThree();
  const narrow = size.width / size.height < 1;
  const gap = 0.45;
  const xs = useMemo(() => {
    let x = 0;
    return LEPAKSHI_STRIP.map((s) => {
      const c = x + s.w / 2;
      x += s.w + gap;
      return c;
    });
  }, []);
  const total = xs[xs.length - 1] + LEPAKSHI_STRIP[LEPAKSHI_STRIP.length - 1].w / 2;
  useFrame((_, dt) => {
    sp.current += (progress.current - sp.current) * Math.min(1, dt * 4);
    const v = (sp.current - last.current) / Math.max(dt, 1e-3);
    last.current = sp.current;
    bend.current += (THREE.MathUtils.clamp(v * 0.8, -1, 1) - bend.current) * 0.1;
    if (group.current) group.current.position.x = 3.2 - sp.current * (total + 2.5);
  });
  return (
    <>
      <PerspectiveCamera makeDefault fov={narrow ? 62 : 38} position={[0, 0, 9]} />
      <group ref={group} position={[0, -0.25, 0]}>
        {LEPAKSHI_STRIP.map((s, i) => (
          <ArcPlane key={s.src} src={s.src} x={xs[i]} w={s.w} h={s.h} bend={bend} />
        ))}
      </group>
    </>
  );
}
