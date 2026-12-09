"use client";

import { Canvas } from "@react-three/fiber";
import { View, Preload } from "@react-three/drei";
import { useExperience } from "@/lib/experience";

/**
 * One WebGL canvas for the whole site. Every 3D moment on the page is a drei <View>
 * that tracks a DOM element, so we never hit the browser's WebGL context limit and
 * only what is on screen gets rendered.
 */
export default function GlobalCanvas() {
  const tier = useExperience((s) => s.tier);
  if (tier === 0) return null;
  return (
    <Canvas
      className="!fixed inset-0 !pointer-events-none"
      style={{ position: "fixed", inset: 0, zIndex: 5, pointerEvents: "none" }}
      dpr={tier === 2 ? [1, 1.75] : [1, 1.25]}
      gl={{ antialias: tier === 2, alpha: true, powerPreference: "high-performance" }}
      eventSource={typeof document !== "undefined" ? document.body : undefined}
      eventPrefix="client"
    >
      <View.Port />
      <Preload all />
    </Canvas>
  );
}
