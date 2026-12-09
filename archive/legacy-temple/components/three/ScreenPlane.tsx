"use client";

import { OrthographicCamera } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";
import { GLSL_COVER, GLSL_FILM, GLSL_NOISE } from "./media";

/**
 * A full-view plane with a custom fragment shader — the base of every
 * "real media" world. Gives the shader: vUv, uSize, uTime, uProgress, uMouse,
 * plus cover/noise/film helpers. Extra uniforms come from `uniforms`.
 */
export default function ScreenPlane({
  fragment,
  uniforms,
  progress,
  onFrame,
}: {
  fragment: string;
  uniforms: Record<string, THREE.IUniform>;
  progress?: { current: number };
  onFrame?: (u: Record<string, THREE.IUniform>, dt: number) => void;
}) {
  const { size } = useThree();
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        toneMapped: false,
        transparent: true,
        uniforms: {
          uSize: { value: new THREE.Vector2(1, 1) },
          uTime: { value: 0 },
          uProgress: { value: 0 },
          uMouse: { value: new THREE.Vector2() },
          ...uniforms,
        },
        vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: /* glsl */ `
          uniform vec2 uSize; uniform float uTime; uniform float uProgress; uniform vec2 uMouse;
          varying vec2 vUv;
          ${GLSL_COVER}
          ${GLSL_NOISE}
          ${GLSL_FILM}
          ${fragment}
        `,
      }),
    [], // eslint-disable-line react-hooks/exhaustive-deps
  );
  useFrame((s, dt) => {
    const u = mat.uniforms;
    if (process.env.NODE_ENV !== "production") {
      const w = window as unknown as { __hbPlanes?: Set<unknown> };
      (w.__hbPlanes ??= new Set()).add(mat);
    }
    u.uSize.value.set(size.width, size.height);
    u.uTime.value = s.clock.elapsedTime;
    if (progress) u.uProgress.value += (progress.current - u.uProgress.value) * Math.min(1, dt * 5);
    u.uMouse.value.lerp(s.pointer, 0.05);
    onFrame?.(u, dt);
  });
  return (
    <>
      {/* drei's orthographic camera works in CSS pixels, so the plane is sized in pixels too */}
      <OrthographicCamera makeDefault position={[0, 0, 5]} />
      <mesh material={mat}>
        <planeGeometry args={[size.width, size.height]} />
      </mesh>
    </>
  );
}

/** Keep a texture's pixel size in a uniform (for cover-fit). */
export function trackRes(tex: THREE.Texture | null, out: THREE.Vector2) {
  const img = tex?.image as { videoWidth?: number; videoHeight?: number; width?: number; height?: number } | undefined;
  if (!img) return;
  const w = img.videoWidth || img.width;
  const h = img.videoHeight || img.height;
  if (w && h) out.set(w, h);
}
