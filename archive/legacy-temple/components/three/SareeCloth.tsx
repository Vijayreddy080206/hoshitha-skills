"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import type { ThreeElements } from "@react-three/fiber";
import type { SareeLook } from "@/lib/catalog";
import { applyLook, createSareeMaterial } from "./sareeMaterial";

export type ClothControl = {
  unroll: number; // 0..1
  hover: number; // 0..1
  pointer: [number, number]; // uv
  wind: number;
};

type Props = Omit<ThreeElements["mesh"], "args"> & {
  look: SareeLook;
  size?: [number, number];
  control?: { current: ClothControl };
  palluStart?: number;
  light?: string;
  segments?: [number, number];
  timeOffset?: number;
};

/** A hanging saree you can unroll, ripple and light. */
export default function SareeCloth({
  look,
  size = [1, 2.4],
  control,
  palluStart = 0.3,
  light,
  segments = [48, 110],
  timeOffset = 0,
  ...mesh
}: Props) {
  const mat = useMemo(() => createSareeMaterial(look, size, { palluStart, light }), [size[0], size[1], palluStart, light]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => applyLook(mat, look), [mat, look]);
  useEffect(() => () => mat.dispose(), [mat]);

  useFrame((state) => {
    const u = mat.uniforms;
    u.uTime.value = state.clock.elapsedTime + timeOffset;
    const c = control?.current;
    if (c) {
      u.uUnroll.value = c.unroll;
      u.uHover.value += (c.hover - u.uHover.value) * 0.08;
      u.uPointer.value.x += (c.pointer[0] - u.uPointer.value.x) * 0.12;
      u.uPointer.value.y += (c.pointer[1] - u.uPointer.value.y) * 0.12;
      u.uWind.value += (c.wind - u.uWind.value) * 0.05;
    }
  });

  return (
    <mesh {...mesh} material={mat} frustumCulled={false}>
      <planeGeometry args={[size[0], size[1], segments[0], segments[1]]} />
    </mesh>
  );
}
