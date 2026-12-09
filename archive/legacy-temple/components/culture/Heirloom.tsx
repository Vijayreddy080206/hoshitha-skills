"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getLenis } from "@/components/providers/Providers";

gsap.registerPlugin(ScrollTrigger);

/**
 * Three generations, one silk. A bridal Kanchipuram is not bought for a day —
 * it is folded in muslin and handed down. Scroll through the life of a saree.
 */
const CHAPTERS = [
  {
    who: "Paati",
    native: "பாட்டி",
    line: "She wore it at her muhurtham, jasmine in her hair, her hands still red with mehendi.",
    media: { type: "image", src: "/media/img/l-gold-bridal.jpg" },
  },
  {
    who: "Amma",
    native: "அம்மா",
    line: "She folded it in muslin, aired it every Margazhi, and opened it only for the weddings that mattered.",
    media: { type: "image", src: "/media/img/l-green-silver.jpg" },
  },
  {
    who: "You",
    native: "நீ",
    line: "Now it waits for you — and one day, it will wait for her.",
    media: { type: "video", src: "/media/v/bride-portrait.mp4" },
  },
] as const;

export default function Heirloom() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (s) => setActive(Math.min(CHAPTERS.length - 1, Math.floor(s.progress * CHAPTERS.length * 0.999))),
    });
    return () => st.kill();
  }, []);

  return (
    <section ref={root} id="heirloom" className="relative h-[260vh] bg-[#0f0804]">
      <div className="sticky top-0 grid h-[100svh] overflow-hidden md:grid-cols-[1fr_1.05fr]">
        {/* media stack */}
        <div className="relative order-1 h-[52svh] md:order-2 md:h-full">
          {CHAPTERS.map((c, i) => (
            <div
              key={c.who}
              className="absolute inset-0 transition-[clip-path,opacity] duration-[1400ms] ease-[var(--ease-silk)]"
              style={{ clipPath: i <= active ? "inset(0 0 0 0)" : "inset(100% 0 0 0)", opacity: i <= active ? 1 : 0.4, zIndex: i }}
            >
              {c.media.type === "video" ? (
                <video className="h-full w-full object-cover" src={c.media.src} autoPlay muted loop playsInline />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={c.media.src} alt="" className={`h-full w-full object-cover transition-transform duration-[6000ms] ${i === active ? "scale-110" : "scale-100"} ${i < 2 ? "sepia-[0.35] saturate-[0.85]" : ""}`} />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0f0804] via-transparent to-transparent md:bg-gradient-to-r md:from-[#0f0804] md:via-transparent" />
            </div>
          ))}
        </div>
        {/* words */}
        <div className="relative z-10 order-2 flex flex-col justify-center px-6 pb-10 md:order-1 md:px-16">
          <p className="text-[0.62rem] uppercase tracking-[0.45em] text-zari">An heirloom, not a purchase</p>
          <div className="mt-8 space-y-2">
            {CHAPTERS.map((c, i) => (
              <div key={c.who} className={`flex items-baseline gap-4 transition-all duration-700 ${i === active ? "opacity-100" : "opacity-25"}`}>
                <span className="text-sm text-zari/80">{c.native}</span>
                <span className={`font-display font-light transition-all duration-700 ${i === active ? "text-6xl md:text-7xl" : "text-3xl"}`}>{c.who}</span>
              </div>
            ))}
          </div>
          <p key={active} className="font-display mt-10 max-w-md animate-[fadeUp_1s_var(--ease-silk)_both] text-2xl italic leading-snug text-ivory/85 md:text-3xl">
            {CHAPTERS[active].line}
          </p>
          <div className="mt-10 flex gap-2">
            {CHAPTERS.map((c, i) => (
              <span key={c.who} className={`h-px flex-1 transition-colors duration-700 ${i <= active ? "bg-zari" : "bg-ivory/20"}`} />
            ))}
          </div>
          <button
            onClick={() => getLenis()?.scrollTo("#weave-kanchipuram", { duration: 2 })}
            className="mt-10 self-start rounded-full border border-zari/50 px-7 py-3 text-[0.65rem] uppercase tracking-[0.4em] text-zari-light transition hover:bg-zari hover:text-ink"
          >
            Begin your heirloom
          </button>
        </div>
      </div>
    </section>
  );
}
