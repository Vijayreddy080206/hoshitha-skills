"use client";

import { PerspectiveCamera } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { usePillarGeometry, StoneMaterial } from "@/components/three/Pillar";
import SareeCloth, { type ClothControl } from "@/components/three/SareeCloth";
import type { Product } from "@/lib/catalog";

/**
 * Dharmavaram — the hanging pillar of Lepakshi.
 * The camera drops to the floor and a Dharmavaram silk slides through the
 * gap beneath the pillar, the way visitors pass a cloth under it.
 */
export default function LepakshiPillar({ progress, product }: { progress: { current: number }; product: Product }) {
  const geo = usePillarGeometry();
  const cam = useRef<THREE.PerspectiveCamera>(null);
  const cloth = useRef<THREE.Group>(null);
  const pillar = useRef<THREE.Group>(null);
  const sp = useRef(0);
  const control = useRef<ClothControl>({ unroll: 1, hover: 0, pointer: [0.5, 0.5], wind: 0 });

  useFrame((state, dt) => {
    sp.current += (progress.current - sp.current) * Math.min(1, dt * 4);
    const p = sp.current;
    const t = state.clock.elapsedTime;
    if (cam.current) {
      // from a wide, low hero angle down to the floor, looking at the gap
      const k = Math.min(1, p * 1.6);
      cam.current.position.set(-2.4 + k * 1.6, 2.6 - k * 2.25, 7.5 - k * 4.2);
      cam.current.lookAt(0.6 - k * 0.6, 1.8 - k * 1.65, 0);
    }
    if (pillar.current) pillar.current.position.y = 0.16 + Math.sin(t * 0.8) * 0.004;
    if (cloth.current) {
      const k = Math.min(1, Math.max(0, (p - 0.25) / 0.7));
      cloth.current.position.x = -7 + k * 12;
    }
  });

  return (
    <>
      <PerspectiveCamera ref={cam} makeDefault fov={38} position={[-2.4, 2.6, 7.5]} />
      <ambientLight intensity={1.1} color="#ffd9b0" />
      <hemisphereLight args={["#ffe9cc", "#6b2d14", 0.8]} />
      <directionalLight position={[3, 6, 4]} intensity={2.0} color="#ffe0b8" />
      <pointLight position={[-2, 0.6, 2]} intensity={6} distance={6} color="#ff9b4a" />
      {/* mandapa floor */}
      <mesh position={[0, -0.1, 0]}>
        <boxGeometry args={[12, 0.2, 8]} />
        <StoneMaterial color="#d8b28a" />
      </mesh>
      {/* the hanging pillar — it does not touch the floor */}
      <group ref={pillar} position={[0, 0.16, 0]}>
        <mesh geometry={geo} scale={[1.2, 1.1, 1.2]}>
          <StoneMaterial color="#efcfa6" />
        </mesh>
      </group>
      {/* its neighbours, firmly grounded */}
      {[-3.4, 3.4].map((x) => (
        <mesh key={x} geometry={geo} position={[x, 0, -1.6]} scale={[1.2, 1.1, 1.2]}>
          <StoneMaterial color="#d9b690" />
        </mesh>
      ))}
      {/* the silk passing beneath */}
      <group ref={cloth} position={[-7, 0.085, 0]} rotation={[-Math.PI / 2, 0, -Math.PI / 2]}>
        <SareeCloth look={product.look} size={[0.95, 5.6]} control={control} palluStart={0.22} light="#ffe2c2" segments={[24, 160]} />
      </group>
    </>
  );
}
