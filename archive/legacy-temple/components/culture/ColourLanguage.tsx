"use client";

import { View } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import ScreenPlane, { trackRes } from "@/components/three/ScreenPlane";
import { useVideoTexture, playWhen } from "@/components/three/media";
import Link from "next/link";
import { COLOURS } from "@/lib/colours";
import { useExperience } from "@/lib/experience";

/**
 * In South India a colour is never just a colour. Pick one and the real silk
 * on screen is re-dyed in it, with what it means and the sarees woven in it.
 */


function DyedSilk({ colour, active }: { colour: { current: THREE.Color }; active: { current: boolean } }) {
  const { texture, video } = useVideoTexture("/media/v/silk.mp4");
  const uniforms = useMemo(
    () => ({ uVid: { value: texture }, uRes: { value: new THREE.Vector2(16, 9) }, uDye: { value: new THREE.Color("#a3142a") } }),
    [texture],
  );
  return (
    <ScreenPlane
      uniforms={uniforms}
      onFrame={(u) => {
        trackRes(texture, u.uRes.value as THREE.Vector2);
        (u.uDye.value as THREE.Color).lerp(colour.current, 0.04);
        playWhen(video, active.current);
      }}
      fragment={/* glsl */ `
        uniform sampler2D uVid; uniform vec2 uRes; uniform vec3 uDye;
        void main() {
          vec2 uv = vUv;
          vec3 s = texture2D(uVid, coverUv((uv - 0.5) / 1.05 + 0.5 + uMouse * 0.01, uSize, uRes)).rgb;
          float L = dot(s, vec3(0.2126, 0.7152, 0.0722));
          L = pow(L * 1.6, 1.25);
          // dye: shadows take the colour deeply, highlights become a silken sheen
          vec3 c = uDye * (0.12 + 1.5 * L);
          c = mix(c, vec3(1.0, 0.95, 0.85), smoothstep(0.55, 1.1, L) * 0.35);
          c = film(c, uv, uTime, 0.03, 0.5);
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }
      `}
    />
  );
}

export default function ColourLanguage() {
  const [i, setI] = useState(0);
  const tier = useExperience((s) => s.tier);
  const colour = useRef(new THREE.Color(COLOURS[0].hex));
  const active = useRef(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => (active.current = e.isIntersecting));
    if (box.current) io.observe(box.current);
    return () => io.disconnect();
  }, []);
  const c = COLOURS[i];

  return (
    <section id="colours" className="relative">
      <div ref={box} className="relative h-[100svh] min-h-[640px] overflow-hidden" style={{ background: c.hex }}>
        {tier > 0 && (
          <View className="absolute inset-0">
            <DyedSilk colour={colour} active={active} />
          </View>
        )}
        <div className="pointer-events-none absolute inset-0 z-[6] bg-[linear-gradient(90deg,rgba(0,0,0,0.55),rgba(0,0,0,0.05)_60%)]" />
        <div className="relative z-10 flex h-full flex-col justify-between px-6 py-24 md:px-16">
          <div>
            <p className="text-[0.62rem] uppercase tracking-[0.45em] text-zari-light">The Language of Colour</p>
            <h2 className="font-display mt-4 max-w-2xl text-[clamp(2.4rem,5.5vw,5rem)] font-light leading-[1] text-ivory">
              In the South, a colour <span className="italic text-zari-shine">is a blessing.</span>
            </h2>
          </div>
          <div className="max-w-xl">
            <p className="text-3xl text-ivory/80 md:text-4xl" key={c.native}>
              {c.native}
            </p>
            <p className="font-display mt-1 text-4xl text-ivory md:text-6xl">{c.name}</p>
            <p className="mt-4 max-w-md text-base leading-relaxed text-ivory/80" key={c.meaning}>
              {c.meaning}
            </p>
            <div className="mt-8 flex flex-wrap gap-3" role="tablist" aria-label="Colours">
              {COLOURS.map((k, j) => (
                <button
                  key={k.id}
                  role="tab"
                  aria-selected={j === i}
                  onClick={() => {
                    setI(j);
                    colour.current.set(k.hex);
                  }}
                  className={`group flex items-center gap-3 rounded-full border py-1.5 pl-1.5 pr-4 text-[0.65rem] uppercase tracking-[0.25em] backdrop-blur transition ${j === i ? "border-ivory bg-white/15 text-ivory" : "border-white/25 text-ivory/75 hover:border-white/60"}`}
                >
                  <span className="h-7 w-7 rounded-full ring-1 ring-white/40" style={{ background: `radial-gradient(circle at 35% 30%, #ffffff66, transparent 45%), ${k.hex}` }} />
                  {k.name}
                </button>
              ))}
            </div>
            <Link
              href={`/collection?colour=${c.id}`}
              className="pointer-events-auto group mt-10 inline-flex items-center gap-4 text-[0.65rem] uppercase tracking-[0.4em] text-ivory"
            >
              <span className="h-px w-10 bg-ivory/60 transition-all duration-500 group-hover:w-16 group-hover:bg-zari-light" />
              See the {c.slugs.length} silks woven in {c.name.toLowerCase()}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
