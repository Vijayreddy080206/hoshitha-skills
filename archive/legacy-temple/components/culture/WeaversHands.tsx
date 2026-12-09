"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * The hands behind the silk. Seeing the work that goes into a handloom saree
 * is what makes its price make sense — so we show it, honestly.
 */
const FACTS = [
  { n: 3, suffix: "", label: "shuttles thrown by hand for a korvai border — body and both borders, interlocked" },
  { n: 6, suffix: " yards", label: "of silk on the loom — in a Kanchipuram even the pallu is woven apart, then joined to the body by hand" },
  { n: 1, suffix: " of 1", label: "every handwoven saree is one of a kind — no two come off the loom exactly alike" },
];

const CHECKS = [
  { t: "Look for the Silk Mark", d: "The Silk Mark label certifies that a saree is pure natural silk." },
  { t: "Look for the Handloom Mark", d: "It tells you the saree was woven on a handloom, not a power loom." },
  { t: "Turn it over", d: "On a handwoven saree the reverse shows tiny irregularities — the weaver's signature." },
];

export default function WeaversHands() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      el.querySelectorAll<HTMLElement>("[data-count]").forEach((n) => {
        const to = Number(n.dataset.count);
        const o = { v: 0 };
        gsap.to(o, { v: to, duration: 1.8, ease: "power2.out", scrollTrigger: { trigger: n, start: "top 85%" }, onUpdate: () => (n.textContent = String(Math.round(o.v))) });
      });
      gsap.fromTo(".hands-video", { scale: 1.25 }, { scale: 1, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="hands" className="relative overflow-hidden bg-[#f4ead6] text-ink" data-tone="light">
      <div className="relative h-[80svh] overflow-hidden">
        <video className="hands-video absolute inset-0 h-full w-full object-cover" src="/media/v/handloom.mp4" autoPlay muted loop playsInline />
        <div className="absolute inset-0 bg-gradient-to-t from-[#f4ead6] via-[#f4ead6]/10 to-black/30" />
        <div className="absolute inset-x-0 bottom-0 px-6 pb-10 md:px-16">
          <p className="text-[0.62rem] uppercase tracking-[0.45em] text-terracotta">The hands behind the silk</p>
          <h2 className="font-display mt-3 max-w-3xl text-[clamp(2.4rem,5.5vw,5rem)] font-light leading-[1]">
            Not made. <span className="italic text-terracotta">Woven</span>, thread by thread.
          </h2>
        </div>
      </div>
      <div className="grid gap-10 px-6 py-16 md:grid-cols-3 md:px-16">
        {FACTS.map((f) => (
          <div key={f.label} className="border-t border-ink/15 pt-6">
            <p className="font-display text-7xl font-light text-terracotta">
              <span data-count={f.n}>0</span>
              <span className="text-3xl">{f.suffix}</span>
            </p>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink/70">{f.label}</p>
          </div>
        ))}
      </div>
      <div className="mx-6 mb-24 grid gap-px overflow-hidden rounded-[2rem] bg-ink/10 md:mx-16 md:grid-cols-3">
        {CHECKS.map((c, i) => (
          <div key={c.t} className="bg-[#efe2c6] p-8">
            <span className="font-display text-5xl text-terracotta/40">0{i + 1}</span>
            <p className="font-display mt-3 text-2xl">{c.t}</p>
            <p className="mt-2 text-sm leading-relaxed text-ink/65">{c.d}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
