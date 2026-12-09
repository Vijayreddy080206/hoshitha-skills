"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * A Vijayanagara-style temple pillar: plinth, carved square blocks, an octagonal
 * shaft with bands, and a cross-shaped flower bracket (pushpa potika) on top.
 * Built from primitives and merged into one geometry so a whole corridor is cheap.
 */
export function usePillarGeometry() {
  return useMemo(() => {
    const parts: THREE.BufferGeometry[] = [];
    const add = (g: THREE.BufferGeometry, y: number, rotY = 0) => {
      g.rotateY(rotY);
      g.translate(0, y, 0);
      parts.push(g.toNonIndexed());
    };
    add(new THREE.BoxGeometry(0.95, 0.22, 0.95), 0.11);
    add(new THREE.BoxGeometry(0.85, 0.12, 0.85), 0.28);
    // lower carved block with inset panels
    add(new THREE.BoxGeometry(0.66, 0.85, 0.66), 0.765);
    add(new THREE.BoxGeometry(0.72, 0.06, 0.72), 0.36);
    add(new THREE.BoxGeometry(0.72, 0.06, 0.72), 1.17);
    add(new THREE.BoxGeometry(0.5, 0.55, 0.69), 0.765);
    add(new THREE.BoxGeometry(0.69, 0.55, 0.5), 0.765);
    // transition to octagon
    add(new THREE.CylinderGeometry(0.3, 0.38, 0.16, 8), 1.28, Math.PI / 8);
    // octagonal shaft
    add(new THREE.CylinderGeometry(0.27, 0.29, 1.45, 8), 2.08, Math.PI / 8);
    for (const y of [1.55, 2.05, 2.6]) add(new THREE.CylinderGeometry(0.33, 0.33, 0.07, 8), y, Math.PI / 8);
    // upper block
    add(new THREE.BoxGeometry(0.58, 0.42, 0.58), 3.0);
    add(new THREE.BoxGeometry(0.66, 0.05, 0.66), 2.79);
    // neck + bracket
    add(new THREE.CylinderGeometry(0.22, 0.26, 0.18, 8), 3.3, Math.PI / 8);
    add(new THREE.BoxGeometry(1.25, 0.16, 0.36), 3.47);
    add(new THREE.BoxGeometry(0.36, 0.16, 1.25), 3.47);
    // drooping bud ends of the bracket
    for (const [x, z] of [[0.62, 0], [-0.62, 0], [0, 0.62], [0, -0.62]] as const) {
      const g = new THREE.SphereGeometry(0.09, 10, 8);
      g.translate(x, 0, z);
      add(g, 3.36);
    }
    add(new THREE.BoxGeometry(0.7, 0.14, 0.7), 3.62);
    const merged = mergeGeometries(parts)!;
    merged.computeVertexNormals();
    parts.forEach((p) => p.dispose());
    return merged;
  }, []);
}

let stoneTex: THREE.CanvasTexture | null = null;
/** Procedural granite: speckle + soft weathering, made once and shared. */
export function getStoneTexture() {
  if (stoneTex || typeof document === "undefined") return stoneTex;
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#8a7258";
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 9000; i++) {
    const v = Math.random();
    g.fillStyle = v < 0.5 ? `rgba(40,28,18,${Math.random() * 0.35})` : `rgba(235,215,185,${Math.random() * 0.25})`;
    const s = Math.random() * 2 + 0.5;
    g.fillRect(Math.random() * 256, Math.random() * 256, s, s);
  }
  for (let i = 0; i < 18; i++) {
    const grd = g.createRadialGradient(Math.random() * 256, Math.random() * 256, 0, Math.random() * 256, Math.random() * 256, 90);
    grd.addColorStop(0, "rgba(30,20,12,0.18)");
    grd.addColorStop(1, "rgba(30,20,12,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 256, 256);
  }
  stoneTex = new THREE.CanvasTexture(c);
  stoneTex.wrapS = stoneTex.wrapT = THREE.RepeatWrapping;
  stoneTex.colorSpace = THREE.SRGBColorSpace;
  return stoneTex;
}

export function StoneMaterial({ color = "#b89a78" }: { color?: string }) {
  const tex = getStoneTexture();
  return <meshStandardMaterial color={color} map={tex ?? undefined} roughness={0.92} metalness={0} />;
}
