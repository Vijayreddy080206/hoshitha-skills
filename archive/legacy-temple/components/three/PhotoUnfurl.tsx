"use client";

import { PerspectiveCamera } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { GLSL_COVER, GLSL_NOISE, getImageTexture } from "./media";

export type UnfurlControl = {
  unroll: number; // 0..1 (driven by the page)
  hover: number;
  pointer: [number, number];
  spin: number; // radians, from drag
  zoom: number; // 0..1 close-up on the weave
  image: number; // index of the image to show
};

const vert = /* glsl */ `
  uniform float uUnroll;
  uniform float uTime;
  uniform float uHover;
  uniform vec2 uPointer;
  uniform vec2 uSize;
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vPosW;
  varying float vShade;
  ${GLSL_NOISE}

  vec3 deform(vec2 uv, out float shade) {
    vec3 p = vec3((uv.x - 0.5) * uSize.x, (uv.y - 0.5) * uSize.y, 0.0);
    float w = uSize.x;
    float R = w * 0.06;
    float front = mix(uSize.y * 0.5 + R * 0.2, -uSize.y * 0.5 - R * 7.0, uUnroll);
    // a curvy front: the middle leads, the borders follow
    front -= sin(uv.x * 3.14159) * w * 0.22 * (1.0 - uUnroll) * smoothstep(0.0, 0.12, uUnroll);
    float open = smoothstep(front - R, front + R * 2.5, p.y);
    float hang = 1.0 - uv.y;
    // fabric: soft drape folds that grow toward the hem, a breath, and the hand's ripple
    float z = sin(uv.x * 9.0 + sin(uv.y * 2.0 + uTime * 0.4) * 0.8) * 0.018 * (0.3 + hang);
    z += (vnoise(uv * vec2(3.0, 2.0) + uTime * 0.08) - 0.5) * 0.06 * hang;
    float d = distance(uv * vec2(uSize.x / uSize.y, 1.0), uPointer * vec2(uSize.x / uSize.y, 1.0));
    z += sin(d * 30.0 - uTime * 5.0) * exp(-d * 5.0) * 0.025 * uHover;
    // the settle wave just behind the front
    float behind = p.y - front;
    z += sin(behind / w * 8.0) * exp(-max(behind, 0.0) / w * 2.0) * 0.08 * step(0.0, behind) * (1.0 - smoothstep(0.85, 1.0, uUnroll));
    p.z += z * w * open;
    shade = 1.0;
    if (p.y < front) {
      float dist = front - p.y;
      float r = max(R * 0.35, R - dist * 0.012);
      float a = dist / r;
      p.y = front - r * sin(a);
      p.z = r * (1.0 - cos(a)) + dist * 0.0008;
      shade = mix(1.0, 0.55 + 0.45 * (0.5 + 0.5 * cos(a)), clamp(a / 1.4, 0.0, 1.0));
    }
    return p;
  }

  void main() {
    vUv = uv;
    float s, s1, s2;
    vec3 p = deform(uv, s);
    vec3 px = deform(uv + vec2(0.005, 0.0), s1);
    vec3 py = deform(uv + vec2(0.0, 0.004), s2);
    vN = normalize(mat3(modelMatrix) * normalize(cross(px - p, py - p)));
    vShade = s;
    vec4 wp = modelMatrix * vec4(p, 1.0);
    vPosW = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const frag = /* glsl */ `
  uniform sampler2D uA;
  uniform sampler2D uB;
  uniform vec2 uResA;
  uniform vec2 uResB;
  uniform float uMix;
  uniform vec2 uSize;
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vPosW;
  varying float vShade;
  ${GLSL_COVER}
  ${GLSL_NOISE}
  void main() {
    vec2 uv = vUv;
    float n = fbm(uv * 3.0 + uTime * 0.05);
    float m = smoothstep(uMix * 1.4 - 0.25, uMix * 1.4 - 0.05, (1.0 - uv.y) * 0.8 + n * 0.4);
    m = 1.0 - m;
    vec3 a = texture2D(uA, coverUv(uv, uSize, uResA)).rgb;
    vec3 b = texture2D(uB, coverUv(uv, uSize, uResB)).rgb;
    vec3 c = mix(a, b, m);
    vec3 N = normalize(vN);
    if (!gl_FrontFacing) N = -N;
    vec3 V = normalize(cameraPosition - vPosW);
    vec3 L = normalize(vec3(-0.4, 0.6, 0.8));
    float diff = 0.78 + 0.32 * dot(N, L);
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), 40.0);
    c = c * diff + vec3(1.0, 0.92, 0.8) * spec * 0.12;
    if (!gl_FrontFacing) c *= 0.35;
    c *= vShade;
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }
`;

export default function PhotoUnfurl({ images, control }: { images: string[]; control: { current: UnfurlControl } }) {
  const { size } = useThree();
  const narrow = size.width / size.height < 0.9;
  const textures = useMemo(() => images.map((src) => getImageTexture(src)), [images]);
  const H = 4.2;
  const W = H * 0.72;
  const group = useRef<THREE.Group>(null);
  const cam = useRef<THREE.PerspectiveCamera>(null);
  const shown = useRef({ cur: 0, next: 0, mix: 0 });
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vert,
        fragmentShader: frag,
        side: THREE.DoubleSide,
        toneMapped: false,
        uniforms: {
          uA: { value: textures[0] },
          uB: { value: textures[0] },
          uResA: { value: new THREE.Vector2(3, 4) },
          uResB: { value: new THREE.Vector2(3, 4) },
          uMix: { value: 0 },
          uSize: { value: new THREE.Vector2(W, H) },
          uTime: { value: 0 },
          uUnroll: { value: 0 },
          uHover: { value: 0 },
          uPointer: { value: new THREE.Vector2(0.5, 0.5) },
        },
      }),
    [textures, W],
  );
  useEffect(() => () => mat.dispose(), [mat]);

  const res = (t: THREE.Texture, out: THREE.Vector2) => {
    const img = t.image as HTMLImageElement | undefined;
    if (img?.width) out.set(img.width, img.height);
  };

  useFrame((s, dt) => {
    const c = control.current;
    const u = mat.uniforms;
    u.uTime.value = s.clock.elapsedTime;
    u.uUnroll.value = c.unroll;
    u.uHover.value += (c.hover - u.uHover.value) * 0.08;
    u.uPointer.value.lerp(new THREE.Vector2(c.pointer[0], c.pointer[1]), 0.12);
    // image switching with a silk wipe
    const sh = shown.current;
    if (c.image !== sh.next && sh.mix === 0) {
      sh.next = c.image;
      u.uB.value = textures[sh.next];
    }
    if (sh.next !== sh.cur) {
      sh.mix = Math.min(1, sh.mix + dt / 1.1);
      u.uMix.value = sh.mix;
      if (sh.mix >= 1) {
        sh.cur = sh.next;
        u.uA.value = textures[sh.cur];
        sh.mix = 0;
        u.uMix.value = 0;
      }
    }
    res(u.uA.value, u.uResA.value);
    res(u.uB.value, u.uResB.value);
    if (group.current) {
      group.current.rotation.y += (c.spin + Math.sin(s.clock.elapsedTime * 0.3) * 0.04 * c.unroll - group.current.rotation.y) * 0.08;
    }
    const k = cam.current;
    if (k) {
      // ride down with the unfurl, then pull back to the whole drape; zoom leans in to the weave
      const r = c.unroll;
      const settle = THREE.MathUtils.smoothstep(r, 0.5, 1);
      const frontY = H / 2 - r * H;
      const y = THREE.MathUtils.lerp(THREE.MathUtils.lerp(H / 2 - 0.3, frontY + 0.5, Math.min(1, r * 1.3)), 0, settle);
      const far = narrow ? 8.2 : 6.9;
      let z = THREE.MathUtils.lerp(3.4, far, settle);
      z = THREE.MathUtils.lerp(z, 2.2, c.zoom);
      const zy = THREE.MathUtils.lerp(y, (c.pointer[1] - 0.5) * H, c.zoom);
      const zx = THREE.MathUtils.lerp(0, (c.pointer[0] - 0.5) * W, c.zoom);
      k.position.lerp(new THREE.Vector3(zx, zy, z), 0.1);
      k.lookAt(zx, zy, 0);
    }
  });

  return (
    <>
      <PerspectiveCamera ref={cam} makeDefault fov={36} position={[0, H / 2, 3.4]} />
      <group ref={group}>
        <mesh material={mat} frustumCulled={false}>
          <planeGeometry args={[W, H, 48, 160]} />
        </mesh>
        {/* brass rod and finials */}
        <mesh position={[0, H / 2 + 0.03, 0.03]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.035, 0.035, W + 0.4, 16]} />
          <meshStandardMaterial color="#c9963f" metalness={1} roughness={0.25} />
        </mesh>
        {[-1, 1].map((sgn) => (
          <mesh key={sgn} position={[sgn * (W / 2 + 0.22), H / 2 + 0.03, 0.03]}>
            <sphereGeometry args={[0.065, 20, 14]} />
            <meshStandardMaterial color="#e0b55a" metalness={1} roughness={0.2} />
          </mesh>
        ))}
      </group>
      <ambientLight intensity={0.6} />
      <directionalLight position={[2, 3, 4]} intensity={2.2} />
      <hemisphereLight args={["#fff3dc", "#3a1a0a", 1.0]} />
    </>
  );
}
