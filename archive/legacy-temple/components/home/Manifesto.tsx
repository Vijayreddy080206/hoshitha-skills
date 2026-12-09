"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { WEAVES, productsByWeave } from "@/lib/catalog";
import { getLenis } from "@/components/providers/Providers";

gsap.registerPlugin(ScrollTrigger);

const PLACE: Record<string, string> = {
  kanchipuram: "/media/v/gopuram.jpg",
  dharmavaram: "/media/img/pl-lepakshi-hall.jpg",
  mysore: "/media/img/pl-mysore-night.jpg",
  everyday: "/media/v/handloom.jpg",
};

/**
 * The index of the four lands, set like the contents page of a heritage book.
 * Hover a name and the place itself floats up beside the cursor in a temple niche.
 */
export default function Manifesto() {
  const root = useRef<HTMLElement>(null);
  const float = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      el.querySelectorAll<SVGPathElement>(".thread").forEach((p) => {
        const len = p.getTotalLength();
        gsap.fromTo(p, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: el, start: "top 80%", end: "top 20%", scrub: 1 } });
      });
      gsap.from(".m-word", { yPercent: 110, stagger: 0.07, ease: "expo.out", duration: 1.3, scrollTrigger: { trigger: el, start: "top 65%" } });
      gsap.from(".m-row", { y: 60, opacity: 0, stagger: 0.1, ease: "expo.out", duration: 1.4, scrollTrigger: { trigger: ".m-rows", start: "top 80%" } });
    }, el);

    // the niche drifts after the cursor with a little lag, like cloth
    const f = float.current;
    if (!f) return () => ctx.revert();
    const xTo = gsap.quickTo(f, "x", { duration: 0.8, ease: "power3" });
    const yTo = gsap.quickTo(f, "y", { duration: 0.8, ease: "power3" });
    const rTo = gsap.quickTo(f, "rotation", { duration: 1.2, ease: "power3" });
    let lastX = 0;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      xTo(e.clientX - r.left);
      yTo(e.clientY - r.top);
      rTo(gsap.utils.clamp(-8, 8, (e.clientX - lastX) * 0.4));
      lastX = e.clientX;
    };
    el.addEventListener("pointermove", move);
    return () => {
      el.removeEventListener("pointermove", move);
      ctx.revert();
    };
  }, []);

  const starts = [80, 330, 590, 850];
  return (
    <section id="weaves" ref={root} className="relative overflow-hidden bg-ivory px-6 pb-28 pt-32 text-ink md:px-16 md:pb-40 md:pt-40" data-tone="light">
      {/* paper and a faint kolam grid */}
      <div className="pointer-events-none absolute inset-0 opacity-[0.5] [background-image:radial-gradient(#d8c39a_1px,transparent_1.2px)] [background-size:28px_28px] [mask-image:linear-gradient(180deg,black,transparent_60%)]" />

      <div className="relative grid items-end gap-10 md:grid-cols-[1.3fr_1fr]">
        <h2 className="font-display text-[clamp(2.6rem,6.4vw,6.2rem)] font-light leading-[0.98]">
          {["Four", "weaves.", "Four", "lands."].map((w, i) => (
            <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
              <span className="m-word inline-block pr-[0.22em]">{w}</span>
            </span>
          ))}
          <br />
          <span className="inline-block overflow-hidden pb-[0.08em] align-bottom">
            <span className="m-word inline-block italic text-maroon">One golden thread.</span>
          </span>
        </h2>
        <div className="max-w-sm md:justify-self-end">
          <p className="text-[0.62rem] uppercase tracking-[0.45em] text-maroon/70">The Weaves</p>
          <p className="mt-4 leading-relaxed text-ink/65">
            Each of our silks comes from one of four weaving towns of the South. Each town has its own loom, its own motifs and its own way of telling a story in thread.
          </p>
          <svg viewBox="0 0 930 380" className="mt-6 h-24 w-full" fill="none" aria-hidden preserveAspectRatio="xMidYMid meet">
            {WEAVES.map((w, i) => (
              <path
                key={w.id}
                className="thread"
                d={`M${starts[i]} 10 C ${starts[i]} 160, ${465 + (i - 1.5) * 40} 180, ${465 + (i - 1.5) * 6} 300 S 465 360, 465 370`}
                stroke={i === 3 ? "#c4643a" : w.theme.bg2}
                strokeWidth={6}
                strokeLinecap="round"
              />
            ))}
          </svg>
        </div>
      </div>

      <ol className="m-rows relative mt-20 border-t border-ink/15" onPointerLeave={() => setHover(null)}>
        {WEAVES.map((w, i) => {
          const n = productsByWeave(w.id).length;
          const dim = hover !== null && hover !== i;
          return (
            <li key={w.id} className="m-row border-b border-ink/15">
              <button
                onPointerEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                onClick={() => getLenis()?.scrollTo(`#weave-${w.id}`, { duration: 2.2 })}
                className={`group grid w-full grid-cols-[2.5rem_1fr_auto] items-center gap-4 py-6 text-left transition-opacity duration-500 md:grid-cols-[4rem_14rem_1fr_auto] md:py-8 ${dim ? "opacity-30" : ""}`}
                data-cursor
              >
                <span className="text-[0.62rem] tracking-[0.3em] text-ink/40">0{i + 1}</span>
                <span className="hidden text-xl text-maroon/80 md:block">{w.native}</span>
                <span className="font-display text-[clamp(2.4rem,6vw,5.6rem)] font-light leading-none transition-transform duration-700 ease-[var(--ease-silk)] group-hover:translate-x-4">
                  {w.name}
                  <span className="ml-4 hidden align-middle font-sans text-[0.62rem] uppercase tracking-[0.35em] text-ink/45 lg:inline">
                    {w.region} · {w.title}
                  </span>
                </span>
                <span className="flex items-center gap-3 text-[0.62rem] uppercase tracking-[0.3em] text-ink/50">
                  <span className="hidden sm:inline">{n} silks</span>
                  <span className="grid h-10 w-10 place-items-center rounded-full border border-ink/20 transition-all duration-500 group-hover:border-maroon group-hover:bg-maroon group-hover:text-ivory">↓</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      {/* the floating niche */}
      <div ref={float} className="pointer-events-none absolute left-0 top-0 z-20 hidden md:block" aria-hidden>
        <div
          className={`relative -ml-[7.5rem] -mt-[10rem] h-[20rem] w-[15rem] transition-[opacity,transform] duration-500 ease-[var(--ease-silk)] ${hover === null ? "scale-75 opacity-0" : "scale-100 opacity-100"}`}
        >
          {WEAVES.map((w, i) => (
            <div
              key={w.id}
              className="arch-mask absolute inset-0 bg-cover bg-center shadow-[0_30px_60px_-20px_rgba(60,20,10,0.5)] transition-[opacity,clip-path] duration-700"
              style={{
                backgroundImage: `url(${PLACE[w.id]})`,
                opacity: hover === i ? 1 : 0,
                clipPath: hover === i ? "inset(0 0 0 0)" : "inset(100% 0 0 0)",
              }}
            />
          ))}
          <div className="arch-mask absolute inset-[7px] border border-zari-light/70" />
        </div>
      </div>
    </section>
  );
}
