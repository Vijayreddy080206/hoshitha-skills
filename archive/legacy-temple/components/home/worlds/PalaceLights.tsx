"use client";

import { PerspectiveCamera } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

/**
 * Mysore — the palace drawn only in light bulbs. As you scroll, the bulbs switch
 * on from the ground up and the centre out, the way the palace glows at Dasara.
 */

type Pt = [number, number];

function onion(cx: number, base: number, r: number, h: number): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i <= 40; i++) {
    const s = i / 40;
    const rad = r * Math.pow(Math.sin(Math.PI * (s * 0.82 + 0.12)), 0.9) * (1 + 0.18 * Math.sin(Math.PI * s * 0.9));
    pts.push([cx - rad * (1 - s * 0.05), base + s * h]);
  }
  const right = pts.map(([x, y]) => [2 * cx - x, y] as Pt).reverse();
  return [...pts, [cx, base + h * 1.18], ...right];
}

const rect = (x0: number, x1: number, y0: number, y1: number): Pt[] => [[x0, y0], [x0, y1], [x1, y1], [x1, y0]];

function arches(x0: number, x1: number, y0: number, h: number, n: number): Pt[][] {
  const out: Pt[][] = [];
  const w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const cx = x0 + w * (i + 0.5);
    const r = w * 0.36;
    const pts: Pt[] = [[cx - r, y0], [cx - r, y0 + h - r]];
    for (let k = 0; k <= 16; k++) {
      const a = Math.PI - (k / 16) * Math.PI;
      pts.push([cx + Math.cos(a) * r, y0 + h - r + Math.sin(a) * r * 1.25]);
    }
    pts.push([cx + r, y0]);
    out.push(pts);
  }
  return out;
}

function palaceLines(): Pt[][] {
  return [
    rect(-2.3, 2.3, 0, 1.7),
    [[-2.3, 1.85], [2.3, 1.85]],
    ...arches(-2.2, 2.2, 0.08, 1.2, 7),
    rect(-0.65, 0.65, 1.7, 2.75),
    onion(0, 2.75, 0.72, 1.25),
    rect(-2.95, -2.25, 0, 2.5),
    rect(2.25, 2.95, 0, 2.5),
    onion(-2.6, 2.5, 0.38, 0.7),
    onion(2.6, 2.5, 0.38, 0.7),
    [[-4.6, 0], [-4.6, 1.15], [-2.95, 1.15]],
    [[2.95, 1.15], [4.6, 1.15], [4.6, 0]],
    ...arches(-4.5, -3.05, 0.08, 0.85, 3),
    ...arches(3.05, 4.5, 0.08, 0.85, 3),
    onion(-3.8, 1.15, 0.22, 0.42),
    onion(3.8, 1.15, 0.22, 0.42),
    onion(-1.4, 1.85, 0.2, 0.38),
    onion(1.4, 1.85, 0.2, 0.38),
  ];
}

function sample(lines: Pt[][], step: number) {
  const out: Pt[] = [];
  for (const line of lines) {
    for (let i = 0; i < line.length - 1; i++) {
      const [x0, y0] = line[i];
      const [x1, y1] = line[i + 1];
      const len = Math.hypot(x1 - x0, y1 - y0);
      const n = Math.max(1, Math.round(len / step));
      for (let k = 0; k < n; k++) out.push([x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n]);
    }
  }
  return out;
}

const vert = /* glsl */ `
  attribute float aOrder;
  attribute float aSeed;
  uniform float uProgress;
  uniform float uTime;
  uniform float uPx;
  varying float vOn;
  varying float vSeed;
  void main() {
    float on = smoothstep(aOrder - 0.03, aOrder + 0.01, uProgress * 1.08);
    float flick = 0.85 + 0.15 * sin(uTime * (3.0 + aSeed * 6.0) + aSeed * 40.0);
    vOn = on * flick;
    vSeed = aSeed;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = uPx * (0.35 + 0.65 * on) * (1.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;
const frag = /* glsl */ `
  varying float vOn;
  varying float vSeed;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float core = smoothstep(0.22, 0.0, d);
    float halo = exp(-d * 4.0) * 0.55;
    vec3 warm = mix(vec3(1.0, 0.78, 0.4), vec3(1.0, 0.9, 0.62), vSeed);
    vec3 off = vec3(0.25, 0.2, 0.18);
    vec3 col = mix(off * core, warm * (core * 1.6 + halo), vOn);
    float a = mix(core * 0.6, core + halo, vOn);
    if (a < 0.01) discard;
    gl_FragColor = vec4(col, a);
  }
`;

export default function PalaceLights({ progress }: { progress: { current: number } }) {
  const cam = useRef<THREE.PerspectiveCamera>(null);
  const sp = useRef(0);
  const { geometry, material, stars } = useMemo(() => {
    const pts = sample(palaceLines(), 0.075);
    const pos = new Float32Array(pts.length * 3);
    const order = new Float32Array(pts.length);
    const seed = new Float32Array(pts.length);
    pts.forEach(([x, y], i) => {
      pos.set([x, y, 0], i * 3);
      order[i] = Math.min(1, (y / 4.2) * 0.6 + (Math.abs(x) / 4.6) * 0.4) * 0.92 + Math.random() * 0.04;
      seed[i] = Math.random();
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aOrder", new THREE.BufferAttribute(order, 1));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    const m = new THREE.ShaderMaterial({
      vertexShader: vert,
      fragmentShader: frag,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uProgress: { value: 0 }, uTime: { value: 0 }, uPx: { value: 260 } },
    });
    const sg = new THREE.BufferGeometry();
    const sp = new Float32Array(600 * 3);
    for (let i = 0; i < 600; i++) sp.set([(Math.random() - 0.5) * 40, Math.random() * 16 - 2, -10 - Math.random() * 10], i * 3);
    sg.setAttribute("position", new THREE.BufferAttribute(sp, 3));
    return { geometry: g, material: m, stars: sg };
  }, []);

  useFrame((state, dt) => {
    sp.current += (progress.current - sp.current) * Math.min(1, dt * 3);
    const p = sp.current;
    material.uniforms.uProgress.value = Math.min(1, Math.max(0, (p - 0.08) / 0.75));
    material.uniforms.uTime.value = state.clock.elapsedTime;
    material.uniforms.uPx.value = state.size.height * 0.55;
    if (cam.current) {
      cam.current.position.set(Math.sin(p * 1.2 - 0.6) * 2.5, 1.9 + p * 0.3, 9.8 - p * 1.6);
      cam.current.lookAt(0, 1.9, 0);
    }
  });

  return (
    <>
      <PerspectiveCamera ref={cam} makeDefault fov={40} position={[0, 2, 10]} />
      <points geometry={stars}>
        <pointsMaterial size={0.05} color="#c7ccff" transparent opacity={0.6} />
      </points>
      <points geometry={geometry} material={material} position={[1.0, 0, 0]} />
    </>
  );
}
