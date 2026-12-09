"use client";

import { OrthographicCamera } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";
import { GLSL_COVER, GLSL_NOISE, useImageTexture } from "./media";
import { trackRes } from "./ScreenPlane";

export type SilkPhotoControl = {
  hover: number; // 0..1 target
  pointer: [number, number]; // uv
  reveal: number; // 0..1 target — the unfurl as the card enters the screen
};

/**
 * A real photograph treated like silk:
 *  - it unfurls from the top with a curved, shaded fold front when it enters the screen
 *  - the cursor sends a ripple through it, like a hand brushing fabric
 *  - a zari sheen sweeps across on hover
 */
export default function SilkPhoto({
  src,
  control,
  radius = 28,
  shape = "arch",
}: {
  src: string;
  control: { current: SilkPhotoControl };
  radius?: number;
  /** "arch": a temple-niche window with a fine zari line; "rounded": a soft rectangle */
  shape?: "arch" | "rounded";
}) {
  const { size } = useThree();
  const { texture } = useImageTexture(src);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        toneMapped: false,
        uniforms: {
          uImg: { value: texture },
          uRes: { value: new THREE.Vector2(3, 4) },
          uSize: { value: new THREE.Vector2(1, 1) },
          uTime: { value: 0 },
          uHover: { value: 0 },
          uPointer: { value: new THREE.Vector2(0.5, 0.5) },
          uReveal: { value: 0 },
          uSweep: { value: -1 },
          uRadius: { value: radius },
          uArch: { value: shape === "arch" ? 1 : 0 },
        },
        vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: /* glsl */ `
          uniform sampler2D uImg; uniform vec2 uRes; uniform vec2 uSize; uniform float uTime;
          uniform float uHover; uniform vec2 uPointer; uniform float uReveal; uniform float uSweep; uniform float uRadius; uniform float uArch;
          varying vec2 vUv;
          ${GLSL_COVER}
          ${GLSL_NOISE}
          // signed distance (px) to a pointed temple arch: negative inside
          float sdArch(vec2 p, vec2 S) {
            float W = S.x;
            float h = min(W * 0.62, S.y * 0.5);
            float spring = S.y - h;
            float R = (h * h + W * W * 0.25) / W;
            vec2 q = vec2(min(p.x, W - p.x), p.y);
            float d = max(-q.x, max(-p.y, p.y - S.y));
            if (p.y > spring) d = max(d, length(q - vec2(R, spring)) - R);
            return d;
          }
          void main() {
            vec2 uv = vUv;
            float aspect = uSize.x / uSize.y;
            // unfurl: a curved front travelling down, the unrevealed part rolled away
            float front = 1.0 - uReveal * 1.25 + sin(uv.x * 3.14159) * 0.08 * (1.0 - uReveal);
            float shown = smoothstep(front - 0.015, front + 0.015, uv.y);
            float rollShade = smoothstep(front + 0.12, front, uv.y) * (1.0 - step(0.999, uReveal));
            // ripple from the pointer
            vec2 d = (uv - uPointer) * vec2(aspect, 1.0);
            float r = length(d);
            float wave = sin(r * 38.0 - uTime * 6.0) * exp(-r * 5.5) * uHover;
            vec2 disp = normalize(d + 1e-5) * wave * 0.012;
            // a gentle fabric breathing everywhere
            disp += (vec2(vnoise(uv * 3.0 + uTime * 0.15), vnoise(uv * 3.0 - uTime * 0.12)) - 0.5) * 0.006;
            vec2 q = (uv - 0.5) / (1.0 + uHover * 0.05) + 0.5 + disp;
            q.y += (1.0 - uReveal) * 0.08;
            vec3 c = texture2D(uImg, coverUv(q, uSize, uRes)).rgb;
            // light on the ripple crests and the zari sweep
            c *= 1.0 + wave * 0.6;
            float sweep = exp(-pow((dot(uv - 0.5, normalize(vec2(1.0, 0.6))) - uSweep) * 6.0, 2.0));
            float lum = dot(c, vec3(0.3, 0.59, 0.11));
            c += vec3(1.0, 0.85, 0.55) * sweep * smoothstep(0.35, 0.9, lum) * 0.55;
            c *= 1.0 - rollShade * 0.55;
            // one house grade, so photos from different shoots read as one collection:
            // gentle contrast, warm shadows, slightly quieted colour, a soft lamp-lit falloff
            float L = dot(c, vec3(0.3, 0.59, 0.11));
            c = mix(vec3(L), c, 0.88);
            c = pow(c, vec3(1.06)) * 1.04;
            c += vec3(0.05, 0.025, 0.0) * (1.0 - L) * (1.0 - L);
            c *= 1.0 - 0.32 * smoothstep(0.35, 0.95, length((uv - vec2(0.5, 0.55)) * vec2(1.25, 1.0)));
            vec2 px = uv * uSize;
            float a;
            if (uArch > 0.5) {
              float d = sdArch(px, uSize);
              a = 1.0 - smoothstep(-1.0, 0.5, d);
              // a fine zari line set just inside the arch, catching the sweep
              float line = 1.0 - smoothstep(0.4, 1.3, abs(d + 9.0));
              vec3 gold = vec3(0.86, 0.66, 0.30) * (0.85 + 0.6 * sweep + 0.25 * uHover);
              c = mix(c, gold, line * 0.9 * shown);
            } else {
              vec2 pc = px - uSize * 0.5;
              vec2 b = uSize * 0.5 - uRadius;
              float corner = length(max(abs(pc) - b, 0.0)) - uRadius;
              a = 1.0 - smoothstep(-1.0, 1.0, corner);
            }
            gl_FragColor = vec4(c, a * shown);
            #include <colorspace_fragment>
          }
        `,
      }),
    [texture, radius, shape],
  );
  useFrame((s, dt) => {
    const u = mat.uniforms;
    const c = control.current;
    u.uSize.value.set(size.width, size.height);
    u.uTime.value = s.clock.elapsedTime;
    trackRes(texture, u.uRes.value);
    u.uHover.value += (c.hover - u.uHover.value) * Math.min(1, dt * 5);
    u.uPointer.value.lerp(new THREE.Vector2(c.pointer[0], c.pointer[1]), 0.15);
    u.uReveal.value += (c.reveal - u.uReveal.value) * Math.min(1, dt * 1.6);
    // the sheen sweeps once each time hover starts
    u.uSweep.value = c.hover > 0.5 ? Math.min(1.4, u.uSweep.value + dt * 1.4) : -1;
  });
  return (
    <>
      <OrthographicCamera makeDefault position={[0, 0, 5]} />
      <mesh material={mat}>
        <planeGeometry args={[size.width, size.height]} />
      </mesh>
    </>
  );
}
