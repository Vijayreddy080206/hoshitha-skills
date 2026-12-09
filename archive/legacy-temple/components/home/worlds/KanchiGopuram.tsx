"use client";

import { PerspectiveCamera } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { getStoneTexture } from "@/components/three/Pillar";

/**
 * Kanchipuram — a gopuram that builds itself tier by tier as you scroll.
 * Every tier is a stepped square frustum with kudu niches and a gold cornice;
 * the barrel-vault crown and its kalasams arrive last.
 */

const TIERS = 7;
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function frustum(wBottom: number, wTop: number, h: number, depthRatio: number) {
  const g = new THREE.CylinderGeometry(wTop / Math.SQRT2, wBottom / Math.SQRT2, h, 4, 1);
  g.rotateY(Math.PI / 4);
  g.scale(1, 1, depthRatio);
  g.computeVertexNormals();
  return g;
}

export default function KanchiGopuram({ progress }: { progress: { current: number } }) {
  const root = useRef<THREE.Group>(null);
  const tiers = useRef<THREE.Group[]>([]);
  const crown = useRef<THREE.Group>(null);
  const sun = useRef<THREE.Mesh>(null);
  const cam = useRef<THREE.PerspectiveCamera>(null);
  const smoothP = useRef(0);
  const { size } = useThree();
  const aspect = size.width / size.height;
  const offsetX = aspect > 1.15 ? 2.3 : 0;
  const dist = aspect > 1.15 ? 14 : 17;

  const stone = useMemo(() => {
    const tex = getStoneTexture();
    const m = new THREE.MeshStandardMaterial({ color: "#f2d7b0", roughness: 0.82, bumpMap: tex ?? undefined, bumpScale: 0.6 });
    return m;
  }, []);
  const gold = useMemo(() => new THREE.MeshStandardMaterial({ color: "#e0a526", metalness: 1, roughness: 0.28, emissive: "#3a2200" }), []);
  const shadow = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3a1a10", roughness: 1 }), []);

  const spec = useMemo(() => {
    const out: { y: number; wb: number; wt: number; h: number; niches: number }[] = [];
    let y = 1.3;
    let w = 3.0;
    for (let i = 0; i < TIERS; i++) {
      const h = 0.52 - i * 0.025;
      const wt = w * 0.86;
      out.push({ y: y + h / 2, wb: w, wt, h, niches: Math.max(2, 7 - i) });
      y += h + 0.06;
      w = wt;
    }
    return { tiers: out, top: y, topW: w };
  }, []);

  const geos = useMemo(
    () => ({
      tiers: spec.tiers.map((t) => frustum(t.wb, t.wt, t.h, 0.62)),
      niche: new THREE.BoxGeometry(0.16, 0.26, 0.08),
      cornice: spec.tiers.map((t) => new THREE.BoxGeometry(t.wb * 1.04, 0.06, t.wb * 0.66)),
    }),
    [spec],
  );

  useFrame((state, dt) => {
    smoothP.current += (progress.current - smoothP.current) * Math.min(1, dt * 4);
    const p = smoothP.current;
    tiers.current.forEach((g, i) => {
      if (!g) return;
      const k = smooth(0.05 + (i / TIERS) * 0.6, 0.15 + (i / TIERS) * 0.6, p);
      g.position.y = (1 - k) * 2.4;
      g.scale.setScalar(0.001 + k);
      g.rotation.y = (1 - k) * 0.6;
    });
    if (crown.current) {
      const k = smooth(0.72, 0.85, p);
      crown.current.position.y = spec.top + (1 - k) * 1.5;
      crown.current.scale.setScalar(0.001 + k);
    }
    if (root.current) root.current.rotation.y = -0.55 + p * 1.0 + Math.sin(state.clock.elapsedTime * 0.2) * 0.03;
    if (sun.current) {
      const s = 0.6 + smooth(0.2, 1, p) * 0.7;
      sun.current.scale.setScalar(s);
    }
    if (cam.current) {
      cam.current.position.set(0, 1.8 + p * 1.8, dist - p * 2.2);
      cam.current.lookAt(0, 2.6 + p * 0.5, 0);
    }
  });

  return (
    <>
      <PerspectiveCamera ref={cam} makeDefault fov={36} position={[0, 2, 10]} />
      <ambientLight intensity={0.55} color="#ffd9b0" />
      <directionalLight position={[-4, 6, 5]} intensity={2.2} color="#ffe2b5" />
      <directionalLight position={[5, 2, -4]} intensity={0.9} color="#ff8a5c" />
      {/* setting sun behind the tower */}
      <mesh ref={sun} position={[offsetX * 0.8, 4.4, -6]}>
        <circleGeometry args={[2.2, 64]} />
        <meshBasicMaterial color="#f0a43a" transparent opacity={0.55} toneMapped={false} />
      </mesh>
      <group ref={root} position={[offsetX, -0.2, 0]}>
        {/* plinth and base */}
        <mesh position={[0, 0.1, 0]} material={stone}>
          <boxGeometry args={[3.7, 0.2, 2.5]} />
        </mesh>
        <mesh position={[0, 0.72, 0]} material={stone}>
          <boxGeometry args={[3.2, 1.05, 2.0]} />
        </mesh>
        {/* doorway */}
        <mesh position={[0, 0.62, 1.0]} material={shadow}>
          <boxGeometry args={[0.6, 0.85, 0.02]} />
        </mesh>
        {[-1.2, -0.75, 0.75, 1.2].map((x) => (
          <mesh key={x} position={[x, 0.72, 1.01]} material={stone}>
            <boxGeometry args={[0.12, 0.95, 0.06]} />
          </mesh>
        ))}
        {spec.tiers.map((t, i) => (
          <group key={i} ref={(g) => { if (g) tiers.current[i] = g; }}>
            <group position={[0, t.y, 0]}>
              <mesh geometry={geos.tiers[i]} material={stone} />
              <mesh geometry={geos.cornice[i]} material={gold} position={[0, -t.h / 2 + 0.01, 0]} />
              {Array.from({ length: t.niches }, (_, k) => {
                const x = -t.wt / 2 + ((k + 0.5) / t.niches) * t.wt;
                const zf = ((t.wb + t.wt) / 4) * 0.62 + 0.01;
                return (
                  <group key={k}>
                    <mesh geometry={geos.niche} material={k % 2 ? stone : shadow} position={[x * 0.95, 0, zf]} />
                    <mesh geometry={geos.niche} material={k % 2 ? stone : shadow} position={[x * 0.95, 0, -zf]} />
                  </group>
                );
              })}
            </group>
          </group>
        ))}
        <group ref={crown} position={[0, spec.top, 0]}>
          <mesh position={[0, 0.02, 0]} rotation={[0, 0, Math.PI / 2]} material={stone}>
            <cylinderGeometry args={[0.42, 0.42, spec.topW * 1.05, 24, 1, false, 0, Math.PI]} />
          </mesh>
          {[-2, -1, 0, 1, 2].map((k) => {
            const x = (k / 2.5) * spec.topW * 0.5;
            const y = 0.42 * Math.sqrt(Math.max(0, 1 - (x / (spec.topW * 0.55)) ** 2)) + 0.05;
            return (
              <group key={k} position={[x, y, 0]}>
                <mesh material={gold} position={[0, 0.09, 0]}>
                  <sphereGeometry args={[0.09, 16, 12]} />
                </mesh>
                <mesh material={gold} position={[0, 0.25, 0]}>
                  <coneGeometry args={[0.04, 0.22, 10]} />
                </mesh>
              </group>
            );
          })}
        </group>
      </group>
    </>
  );
}
