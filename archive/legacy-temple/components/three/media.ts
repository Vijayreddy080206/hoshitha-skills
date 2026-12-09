"use client";

import { useEffect, useMemo, useState } from "react";
import * as THREE from "three";

/**
 * Media helpers for WebGL: real videos and photos as textures.
 * Textures are cached per URL so several views can share one download / one <video>.
 */

const videoCache = new Map<string, { video: HTMLVideoElement; texture: THREE.VideoTexture; users: number }>();
if (typeof window !== "undefined" && process.env.NODE_ENV !== "production") (window as unknown as { __hbVideos: typeof videoCache }).__hbVideos = videoCache;

export function getVideo(src: string, opts?: { loop?: boolean; autoplay?: boolean }) {
  let entry = videoCache.get(src);
  if (!entry) {
    const video = document.createElement("video");
    video.src = src;
    video.crossOrigin = "anonymous";
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.loop = opts?.loop ?? true;
    video.preload = "auto";
    video.setAttribute("playsinline", "");
    video.setAttribute("muted", "");
    const texture = new THREE.VideoTexture(video);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.generateMipmaps = false;
    entry = { video, texture, users: 0 };
    videoCache.set(src, entry);
  }
  if (opts?.autoplay !== false) entry.video.play().catch(() => {});
  return entry;
}

/** A playing <video> as a texture; also reports its aspect once metadata loads. */
export function useVideoTexture(src: string, opts?: { loop?: boolean; autoplay?: boolean }) {
  const entry = useMemo(() => (typeof document === "undefined" ? null : getVideo(src, opts)), [src]); // eslint-disable-line react-hooks/exhaustive-deps
  const [aspect, setAspect] = useState(16 / 9);
  useEffect(() => {
    if (!entry) return;
    entry.users++;
    const v = entry.video;
    const onMeta = () => v.videoWidth && setAspect(v.videoWidth / v.videoHeight);
    if (v.readyState >= 1) onMeta();
    v.addEventListener("loadedmetadata", onMeta);
    if (opts?.autoplay !== false) v.play().catch(() => {});
    return () => {
      v.removeEventListener("loadedmetadata", onMeta);
      entry.users--;
      if (entry.users <= 0) v.pause();
    };
  }, [entry]); // eslint-disable-line react-hooks/exhaustive-deps
  return { texture: entry?.texture ?? null, video: entry?.video ?? null, aspect };
}

const imageCache = new Map<string, THREE.Texture>();
const loader = typeof window !== "undefined" ? new THREE.TextureLoader() : null;

export function getImageTexture(src: string, onLoad?: (t: THREE.Texture) => void) {
  let t = imageCache.get(src);
  if (!t) {
    t = loader!.load(src, (tex) => {
      tex.needsUpdate = true;
      onLoad?.(tex);
    });
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    imageCache.set(src, t);
  } else if (t.image && onLoad) onLoad(t);
  return t;
}

/** Photo as texture + its aspect ratio (1 until loaded). */
export function useImageTexture(src: string) {
  const [aspect, setAspect] = useState(1);
  const texture = useMemo(() => {
    if (typeof window === "undefined") return null;
    return getImageTexture(src, (t) => {
      const img = t.image as HTMLImageElement;
      if (img?.width) setAspect(img.width / img.height);
    });
  }, [src]);
  return { texture, aspect };
}

/** Play a video only while its section is on screen (saves battery and decoding on phones). */
export function playWhen(video: HTMLVideoElement | null, on: boolean) {
  if (!video) return;
  if (on && video.paused) video.play().catch(() => {});
  else if (!on && !video.paused) video.pause();
}

/* ------------------------------- GLSL ------------------------------- */

/** UV that behaves like CSS object-fit: cover. */
export const GLSL_COVER = /* glsl */ `
  vec2 coverUv(vec2 uv, vec2 box, vec2 media) {
    float rb = box.x / box.y;
    float rm = media.x / media.y;
    vec2 s = rb > rm ? vec2(1.0, rm / rb) : vec2(rb / rm, 1.0);
    return (uv - 0.5) * s + 0.5;
  }
`;

export const GLSL_NOISE = /* glsl */ `
  float hash12(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
  float vnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    float a = hash12(i), b = hash12(i + vec2(1, 0)), c = hash12(i + vec2(0, 1)), d = hash12(i + vec2(1, 1));
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }
  float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * vnoise(p); p *= 2.03; a *= 0.5; } return s; }
`;

/** Film finish: grain + vignette. */
export const GLSL_FILM = /* glsl */ `
  vec3 film(vec3 c, vec2 uv, float t, float grain, float vig) {
    float g = fract(sin(dot(uv * vec2(1920.0, 1080.0) + t * 61.0, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
    c += g * grain;
    float v = 1.0 - smoothstep(0.25, 0.95, length((uv - 0.5) * vec2(1.15, 1.0)));
    return c * mix(1.0, v, vig);
  }
`;
