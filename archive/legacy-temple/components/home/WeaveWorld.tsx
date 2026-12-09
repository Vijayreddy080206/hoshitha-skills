"use client";

import { View } from "@react-three/drei";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { productsByWeave, inr, weaveById, type WeaveId } from "@/lib/catalog";
import { useExperience } from "@/lib/experience";
import Link from "next/link";
import { KanchiGopuramReal, LepakshiGallery, LoomReal, MysorePalaceReal } from "./worlds/RealWorlds";

gsap.registerPlugin(ScrollTrigger);

/** Hand-drawn feel backdrops, one per culture. */
function Backdrop({ id }: { id: WeaveId }) {
  if (id === "kanchipuram")
    return (
      <>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_40%,#8a1a28_0%,#3a0a12_60%,#22050a_100%)]" />
        <div className="temple-border absolute inset-x-0 top-0 opacity-70 [--c1:#e0a526]" />
        <div className="temple-border absolute inset-x-0 bottom-0 rotate-180 opacity-70" />
        {/* kolam dot grid */}
        <div className="absolute inset-0 opacity-[0.12] [background-image:radial-gradient(#f8ead0_1.2px,transparent_1.3px)] [background-size:34px_34px]" />
      </>
    );
  if (id === "dharmavaram")
    return (
      <>
        <div className="absolute inset-0 scale-110 bg-cover bg-center blur-md brightness-[0.38] saturate-[0.9]" style={{ backgroundImage: "url(/media/img/pl-lepakshi-mandapa.jpg)" }} />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(168,73,42,0.35),rgba(40,14,6,0.85)_75%)]" />
        {/* Lepakshi ceiling-painting frieze: lotus medallions and creeper bands */}
        <svg className="absolute inset-x-0 top-0 h-40 w-full opacity-25" preserveAspectRatio="none" viewBox="0 0 1200 160" aria-hidden>
          <defs>
            <pattern id="lep" width="120" height="160" patternUnits="userSpaceOnUse">
              <circle cx="60" cy="70" r="34" fill="none" stroke="#1b0b05" strokeWidth="3" />
              <circle cx="60" cy="70" r="20" fill="none" stroke="#f0c35a" strokeWidth="2" />
              {Array.from({ length: 8 }, (_, i) => (
                <ellipse key={i} cx="60" cy="44" rx="6" ry="12" fill="#f0c35a" opacity="0.8" transform={`rotate(${i * 45} 60 70)`} />
              ))}
              <path d="M0 130 Q30 110 60 130 T120 130" fill="none" stroke="#1b0b05" strokeWidth="3" />
              <path d="M0 145 H120" stroke="#f0c35a" strokeWidth="2" />
            </pattern>
          </defs>
          <rect width="1200" height="160" fill="url(#lep)" />
        </svg>
      </>
    );
  if (id === "mysore")
    return (
      <>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_100%,#1d2370_0%,#0b0e33_45%,#04051a_100%)]" />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#ffb74a]/10 to-transparent" />
      </>
    );
  return (
    <>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#fbf3e2_0%,#f1e1bf_100%)]" />
      {/* morning sun through a window */}
      <div className="absolute -left-1/4 -top-1/4 h-[150%] w-[80%] rotate-12 bg-[repeating-linear-gradient(90deg,rgba(255,214,140,0.25)_0_60px,transparent_60px_140px)] blur-2xl" />
    </>
  );
}

function Scene({ id, progress, active }: { id: WeaveId; progress: { current: number }; active: { current: boolean } }) {
  if (id === "kanchipuram") return <KanchiGopuramReal progress={progress} active={active} />;
  if (id === "dharmavaram") return <LepakshiGallery progress={progress} />;
  if (id === "mysore") return <MysorePalaceReal progress={progress} />;
  return <LoomReal progress={progress} active={active} />;
}

const LINES: Record<WeaveId, string> = {
  kanchipuram: "The gopuram rises tier by tier — the same temple towers that are woven into every Kanchi border.",
  dharmavaram: "Walk the painted halls of Lepakshi, where a pillar hangs a hair's breadth above the floor, and the silks that carry its colours.",
  mysore: "Scroll, and the palace lights up bulb by bulb, as it does every Dasara. Mysore silk carries that glow in its gold.",
  everyday: "Thread by thread, the loom comes alive. Handloom cotton for the days between festivals.",
};

export default function WeaveWorld({ id, index }: { id: WeaveId; index: number }) {
  const w = weaveById(id);
  const tier = useExperience((s) => s.tier);
  const pin = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const active = useRef(false);
  const products = productsByWeave(id);
  const minPrice = Math.min(...products.map((p) => p.price));

  useEffect(() => {
    const el = pin.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => (progress.current = self.progress),
      });
      ScrollTrigger.create({ trigger: el, start: "top bottom", end: "bottom top", onToggle: (self) => (active.current = self.isActive) });
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 70%", end: "top top", scrub: 1 } });
      tl.from(".w-native", { yPercent: 40, opacity: 0, ease: "none" }).from(".w-title", { y: 40, opacity: 0, ease: "none" }, "<0.2");
      gsap.to(".w-native", { xPercent: -12, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 1 } });
      gsap.fromTo(
        ".w-sig",
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, stagger: 0.05, ease: "none", scrollTrigger: { trigger: el, start: "40% top", end: "60% top", scrub: 1 } },
      );
      gsap.fromTo(
        ".w-line",
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, ease: "none", scrollTrigger: { trigger: el, start: "30% top", end: "45% top", scrub: 1 } },
      );
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section id={`weave-${id}`} className="relative" style={{ background: w.theme.bg, color: w.theme.text }} data-weave={id} data-tone={id === "everyday" ? "light" : "dark"}>
      <div ref={pin} className="relative h-[230vh]">
        <div className="sticky top-0 h-[100svh] overflow-hidden">
          <Backdrop id={id} />
          {tier > 0 && (
            <View className="absolute inset-0">
              <Scene id={id} progress={progress} active={active} />
            </View>
          )}
        </div>
        {/* text rides in its own sticky layer so it can sit above the shared WebGL canvas */}
        <div className="pointer-events-none sticky top-0 z-10 -mt-[100svh] h-[100svh]">
          <div
            className="absolute inset-0"
            style={{ background: `linear-gradient(0deg, ${w.theme.bg}f2 0%, ${w.theme.bg}99 22%, transparent 55%), linear-gradient(90deg, ${w.theme.bg}cc 0%, transparent 45%), linear-gradient(180deg, ${w.theme.bg}99 0%, transparent 20%), linear-gradient(270deg, ${w.theme.bg}aa 0%, transparent 32%)` }}
          />
          <div
            className="w-native pointer-events-none absolute left-6 top-[16%] whitespace-nowrap md:left-16 md:top-[14%] text-[clamp(4.5rem,17vw,16rem)] leading-none"
            style={{ color: "transparent", WebkitTextStroke: `1.2px ${w.theme.accent}`, opacity: 0.4 }}
          >
            {w.native}
          </div>
          <div className="relative flex h-full flex-col justify-between px-6 pb-10 pt-24 md:px-16 md:pb-16 md:pt-32">
            <div className="flex items-center gap-4 text-[0.62rem] uppercase tracking-[0.45em]" style={{ color: w.theme.muted }}>
              <span>Chapter 0{index + 1}</span>
              <span className="h-px w-12" style={{ background: w.theme.accent }} />
              <span>{w.region}</span>
            </div>
            <div className="flex items-end justify-between gap-10">
            <div className="pointer-events-none min-w-0">

              <div className="w-title max-w-xl">
                <h2 className="font-display text-[clamp(2.6rem,6vw,5.5rem)] font-light leading-[0.95]">{w.name}</h2>
                <p className="font-display mt-2 text-2xl italic md:text-3xl" style={{ color: w.theme.accent }}>
                  {w.title}
                </p>
              </div>
              <p className="w-line mt-6 max-w-md text-sm leading-relaxed md:text-base" style={{ color: w.theme.muted }}>
                {LINES[id]}
              </p>
            </div>
            <div className="w-sig hidden w-[23rem] shrink-0 rounded-[1.75rem] p-6 backdrop-blur-md lg:block" style={{ background: `${w.theme.bg}8c`, boxShadow: `inset 0 0 0 1px ${w.theme.accent}33` }}>
              <dl>
                {w.signature.map((s) => (
                  <div key={s.label} className="border-b py-4 first:pt-0" style={{ borderColor: `${w.theme.accent}33` }}>
                    <dt className="text-[0.58rem] uppercase tracking-[0.4em]" style={{ color: w.theme.accent }}>
                      {s.label}
                    </dt>
                    <dd className="font-display mt-1 text-xl leading-snug">{s.text}</dd>
                  </div>
                ))}
              </dl>
              <Link
                href={`/collection?weave=${id}`}
                className="pointer-events-auto group mt-6 flex items-center justify-between rounded-full border px-6 py-4 text-[0.62rem] uppercase tracking-[0.35em] transition-colors duration-500"
                style={{ borderColor: `${w.theme.accent}88` }}
                data-cursor
              >
                <span>
                  {products.length} {w.name} silks · from {inr(minPrice)}
                </span>
                <span className="transition-transform duration-500 group-hover:translate-x-1" style={{ color: w.theme.accent }}>
                  →
                </span>
              </Link>
            </div>
            </div>
          </div>
        </div>
      </div>

      {/* on small screens the way in sits under the scene */}
      <div className="relative z-10 px-6 pb-16 pt-4 lg:hidden">
        <Link href={`/collection?weave=${id}`} className="flex items-center justify-between rounded-full border px-6 py-4 text-[0.62rem] uppercase tracking-[0.3em]" style={{ borderColor: `${w.theme.accent}88` }}>
          <span>
            {products.length} silks · from {inr(minPrice)}
          </span>
          <span style={{ color: w.theme.accent }}>→</span>
        </Link>
      </div>
    </section>
  );
}
