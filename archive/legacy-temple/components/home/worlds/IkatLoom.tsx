"use client";

import { PerspectiveCamera } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

/**
 * Everyday weaves — the ikat loom. Every warp thread is dyed before weaving, so on
 * the loom the threads start out of step; as you scroll they slide into line and
 * the pattern appears, keeping ikat's signature feathered edges.
 */

const vert = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vN;
  void main() {
    vUv = uv;
    vec3 p = position;
    p.z += sin(uv.y * 6.0 + uTime * 0.8) * 0.03 + sin(uv.x * 9.0 + uTime * 0.6) * 0.015;
    vN = normalize(normalMatrix * vec3(-cos(uv.x * 9.0 + uTime * 0.6) * 0.1, -cos(uv.y * 6.0 + uTime * 0.8) * 0.15, 1.0));
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const frag = /* glsl */ `
  uniform float uAlign;
  uniform float uTime;
  uniform float uWeft;
  varying vec2 vUv;
  varying vec3 vN;
  float hash(float n) { return fract(sin(n * 91.345) * 47453.21); }
  void main() {
    float N = 120.0;
    float col = floor(vUv.x * N);
    float within = fract(vUv.x * N);
    float shift = (hash(col) - 0.5) * 0.55 * (1.0 - uAlign) + (hash(col + 7.0) - 0.5) * 0.012;
    float y = vUv.y + shift;
    vec2 q = vec2(vUv.x * 5.0, y * 3.2);
    float d = abs(fract(q.x) - 0.5) + abs(fract(q.y) - 0.5);
    vec3 indigo = vec3(0.02, 0.04, 0.16);
    vec3 rust = vec3(0.55, 0.12, 0.03);
    vec3 ivory = vec3(0.86, 0.78, 0.62);
    vec3 mustard = vec3(0.75, 0.48, 0.05);
    vec3 c = indigo;
    c = mix(c, ivory, step(d, 0.34));
    c = mix(c, rust, step(d, 0.24));
    c = mix(c, mustard, step(d, 0.08));
    // border bands at both edges, like a saree
    float edge = min(vUv.x, 1.0 - vUv.x);
    c = mix(c, rust, step(edge, 0.05));
    c = mix(c, mustard, step(abs(edge - 0.035), 0.004));
    // thread roundness + weft
    float round = 0.75 + 0.25 * sin(within * 3.14159);
    float weft = 0.92 + 0.08 * step(0.5, fract(vUv.y * 260.0)) * uWeft;
    float l = 0.55 + 0.45 * max(0.0, dot(normalize(vN), normalize(vec3(-0.3, 0.5, 0.8))));
    vec3 outc = c * round * weft * l * 1.25;
    gl_FragColor = vec4(outc, 1.0);
    #include <colorspace_fragment>
  }
`;

export default function IkatLoom({ progress }: { progress: { current: number } }) {
  const cam = useRef<THREE.PerspectiveCamera>(null);
  const sp = useRef(0);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vert,
        fragmentShader: frag,
        side: THREE.DoubleSide,
        uniforms: { uAlign: { value: 0 }, uTime: { value: 0 }, uWeft: { value: 0 } },
      }),
    [],
  );
  useFrame((state, dt) => {
    sp.current += (progress.current - sp.current) * Math.min(1, dt * 3.5);
    const p = sp.current;
    const k = Math.min(1, Math.max(0, (p - 0.1) / 0.6));
    mat.uniforms.uAlign.value = 1 - Math.pow(1 - k, 3);
    mat.uniforms.uWeft.value = k;
    mat.uniforms.uTime.value = state.clock.elapsedTime;
    if (cam.current) {
      cam.current.position.set(1.2 - p * 1.0, 0.6 + p * 0.4, 7.2 - p * 1.2);
      cam.current.lookAt(0.6, 0, 0);
    }
  });
  return (
    <>
      <PerspectiveCamera ref={cam} makeDefault fov={40} position={[1, 0.6, 5.6]} />
      <ambientLight intensity={0.8} />
      <directionalLight position={[-3, 4, 3]} intensity={1.6} color="#fff1d6" />
      <group position={[1.2, 0, 0]} rotation={[-0.22, -0.32, 0.04]}>
        <mesh material={mat}>
          <planeGeometry args={[3.2, 3.4, 60, 60]} />
        </mesh>
        {/* loom beams */}
        {[1.8, -1.8].map((y) => (
          <mesh key={y} position={[0, y, 0.05]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.09, 0.09, 3.7, 20]} />
            <meshStandardMaterial color="#6b4423" roughness={0.7} />
          </mesh>
        ))}
      </group>
    </>
  );
}
