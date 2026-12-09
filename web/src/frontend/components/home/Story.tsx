"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Media from "@/frontend/components/media/Media";
import { assetFile, assetMeta, assetRatio, type AssetId } from "@/shared/assets";
import { getLenis } from "@/frontend/providers/Providers";
import { useMusic } from "@/frontend/components/chrome/Sound";

gsap.registerPlugin(ScrollTrigger);

/**
 * Shot 2 — the story of silk, then the story of Hoshitha.
 * The page holds still and the story travels left as you scroll: five chapters laid
 * out like a gallery wall — paintings of every shape at different heights, one gold
 * hairline running through all of it, great faint arcs, painted creatures flying
 * across the frames. Every piece moves at its own depth; images open as they arrive.
 * The past is painted; when the story reaches Hoshitha, the images become photographs.
 */

/**
 * positions: x / w in vw and y in svh, relative to the chapter. Desktop chapters are 100vw wide,
 * mobile 170vw. An image is `w` wide but never taller than `h` svh (its real shape decides),
 * so the wall keeps its rhythm on wide and tall screens alike.
 */
type Pos = { x: number; y: number; w?: number; h?: number };
type Item =
  | { kind: "image"; id: AssetId; d: Pos; m: Pos; depth?: number; round?: boolean }
  | { kind: "cutout"; id: AssetId; d: Pos; m: Pos; depth?: number; delay?: number }
  | { kind: "title"; d: Pos; m: Pos }
  | { kind: "intro"; d: Pos; m: Pos }
  | { kind: "side"; d: Pos; m: Pos }
  | { kind: "cta"; d: Pos; m: Pos };

type Chapter = {
  numeral: string;
  title: string;
  intro: string;
  side: string;
  cta: { label: string; href?: string };
  photo?: boolean;
  /** where the great outline numeral sits */
  seal: { d: Pos; m: Pos };
  items: Item[];
};

// TODO(story): the Hoshitha chapter is written without facts we don't have yet (founder, city, year,
// the meaning of the name). Replace intro/side of chapter V with the real story once it is shared.
const CHAPTERS: Chapter[] = [
  {
    numeral: "I",
    title: "Born of a thread",
    intro: "Long before it was worn, silk was a secret — unwound by hand from a cocoon no bigger than a fingertip.",
    side: "A single cocoon gives one unbroken thread, hundreds of metres long. Thousands of them go into one saree.",
    cta: { label: "Chapter I" },
    seal: { d: { x: 79, y: 55 }, m: { x: 124, y: 56 } },
    items: [
      { kind: "image", id: "S1", d: { x: 4, y: 9, w: 16, h: 34 }, m: { x: 5, y: 9, w: 42, h: 23 }, depth: 0.94 },
      { kind: "intro", d: { x: 25, y: 12, w: 20 }, m: { x: 52, y: 11, w: 43 } },
      { kind: "title", d: { x: 23, y: 27 }, m: { x: 5, y: 36 } },
      { kind: "cta", d: { x: 30, y: 50 }, m: { x: 8, y: 54 } },
      { kind: "image", id: "S2", d: { x: 27, y: 57, w: 23, h: 31 }, m: { x: 56, y: 59, w: 58, h: 22 }, depth: 1.06 },
      { kind: "side", d: { x: 54, y: 61, w: 17 }, m: { x: 5, y: 60, w: 46 } },
      { kind: "cutout", id: "C1", d: { x: 69, y: 8, w: 17 }, m: { x: 118, y: 12, w: 46 }, depth: 1.32 },
    ],
  },
  {
    numeral: "II",
    title: "The cloth of kings",
    intro: "It crossed deserts and seas. Kings paid for it in gold, and gave it as their finest gift.",
    side: "Bolts of silk travelled with royal caravans and were laid before thrones at coronations and weddings.",
    cta: { label: "Chapter II" },
    seal: { d: { x: 84, y: 0 }, m: { x: 118, y: 0 } },
    items: [
      { kind: "intro", d: { x: 5, y: 12, w: 21 }, m: { x: 5, y: 11, w: 50 } },
      { kind: "title", d: { x: 3, y: 27 }, m: { x: 5, y: 36 } },
      { kind: "cta", d: { x: 21, y: 50 }, m: { x: 8, y: 54 } },
      { kind: "image", id: "S5", round: true, d: { x: 75, y: 8, w: 14, h: 26 }, m: { x: 60, y: 10, w: 36 }, depth: 1.08 },
      { kind: "image", id: "S4", d: { x: 3, y: 56, w: 15, h: 32 }, m: { x: 5, y: 59, w: 38, h: 24 }, depth: 0.96 },
      { kind: "side", d: { x: 21, y: 61, w: 19 }, m: { x: 48, y: 60, w: 46 } },
      { kind: "image", id: "S3", d: { x: 45, y: 56, w: 30, h: 31 }, m: { x: 102, y: 12, w: 62, h: 22 }, depth: 1.04 },
      { kind: "cutout", id: "C2", d: { x: 78, y: 40, w: 19 }, m: { x: 112, y: 52, w: 52 }, depth: 1.38, delay: 1.2 },
    ],
  },
  {
    numeral: "III",
    title: "Woven for queens",
    intro: "In palace workshops, master weavers spent months on a single saree.",
    side: "The gold was real: fine silver thread, dipped in gold and wound by hand — so a royal saree shone for generations.",
    cta: { label: "Chapter III" },
    seal: { d: { x: 82, y: 2 }, m: { x: 120, y: 56 } },
    items: [
      { kind: "image", id: "S6", d: { x: 3, y: 9, w: 16, h: 34 }, m: { x: 5, y: 9, w: 40, h: 23 }, depth: 0.95 },
      { kind: "intro", d: { x: 24, y: 12, w: 20 }, m: { x: 50, y: 11, w: 46 } },
      { kind: "title", d: { x: 23, y: 27 }, m: { x: 5, y: 36 } },
      { kind: "cta", d: { x: 29, y: 50 }, m: { x: 8, y: 54 } },
      { kind: "image", id: "S7", d: { x: 22, y: 56, w: 14, h: 31 }, m: { x: 5, y: 59, w: 36, h: 23 }, depth: 1.05 },
      { kind: "side", d: { x: 40, y: 61, w: 17 }, m: { x: 46, y: 60, w: 48 } },
      { kind: "image", id: "S8", d: { x: 62, y: 55, w: 26, h: 33 }, m: { x: 100, y: 12, w: 62, h: 23 }, depth: 0.93 },
    ],
  },
  {
    numeral: "IV",
    title: "Mother to daughter",
    intro: "Then it was folded in muslin and handed down — queen to princess, wedding after wedding.",
    side: "A silk saree was never only clothing. It was a family's memory, kept for the days that mattered.",
    cta: { label: "Chapter IV" },
    seal: { d: { x: 76, y: 54 }, m: { x: 112, y: 4 } },
    items: [
      { kind: "intro", d: { x: 5, y: 12, w: 21 }, m: { x: 5, y: 11, w: 52 } },
      { kind: "cutout", id: "C3", d: { x: 71, y: 6, w: 15 }, m: { x: 62, y: 8, w: 40 }, depth: 1.34, delay: 0.6 },
      { kind: "title", d: { x: 3, y: 27 }, m: { x: 5, y: 36 } },
      { kind: "cta", d: { x: 11, y: 50 }, m: { x: 8, y: 54 } },
      { kind: "image", id: "S9", d: { x: 4, y: 55, w: 15, h: 32 }, m: { x: 5, y: 59, w: 38, h: 24 }, depth: 1.04 },
      { kind: "image", id: "S10", d: { x: 23, y: 57, w: 18, h: 29 }, m: { x: 48, y: 60, w: 44, h: 21 }, depth: 0.94 },
      { kind: "side", d: { x: 45, y: 61, w: 19 }, m: { x: 100, y: 60, w: 56 } },
    ],
  },
  {
    numeral: "V",
    title: "And now, Hoshitha",
    intro: "Hoshitha was born from a simple wish: to bring those royal silks home again.",
    side: "Every piece is chosen by hand from weavers who still work the old way, and sent to you wrapped as a gift fit for a queen.",
    cta: { label: "Enter the collection", href: "/collection" },
    photo: true,
    seal: { d: { x: 56, y: 2 }, m: { x: 118, y: 52 } },
    items: [
      { kind: "image", id: "S11", d: { x: 3, y: 9, w: 23, h: 32 }, m: { x: 5, y: 9, w: 56, h: 22 }, depth: 0.95 },
      { kind: "intro", d: { x: 31, y: 12, w: 22 }, m: { x: 74, y: 11, w: 44 } },
      { kind: "title", d: { x: 30, y: 27 }, m: { x: 5, y: 36 } },
      { kind: "cta", d: { x: 34, y: 50 }, m: { x: 8, y: 54 } },
      { kind: "image", id: "S12", d: { x: 30, y: 56, w: 14, h: 31 }, m: { x: 5, y: 59, w: 36, h: 23 }, depth: 1.05 },
      { kind: "side", d: { x: 48, y: 61, w: 19 }, m: { x: 74, y: 60, w: 44 } },
      { kind: "image", id: "S13", d: { x: 73, y: 54, w: 17, h: 35 }, m: { x: 124, y: 9, w: 42, h: 28 }, depth: 0.93 },
    ],
  },
];

/**
 * B1 — the painted sky the whole wall hangs in front of: dark and stormy where the history
 * begins, opening to a warm light where the story reaches Hoshitha. It is dimmed and drifts
 * slowly, so it gives the wall depth without competing with the paintings. Until B1 exists,
 * a quiet procedural cloud stands in, with its file name in the corner.
 */
function StorySky() {
  const f = assetFile("B1");
  return (
    <>
      <div data-sky className="pointer-events-none absolute inset-y-0 left-0 will-change-transform" style={{ width: `max(128vw, ${(100 * assetRatio("B1")).toFixed(1)}svh)` }} aria-hidden>
        {f ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={f.src} alt="" className="h-full w-full object-cover opacity-[0.72]" decoding="async" draggable={false} />
        ) : (
          <svg className="h-full w-full" preserveAspectRatio="none">
            <filter id="hb-sky" x="0" y="0" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency="0.0021 0.0043" numOctaves="5" seed="11" />
              <feColorMatrix type="matrix" values="0 0 0 0 0.42  0 0 0 0 0.25  0 0 0 0 0.14  1.5 0 0 0 -0.6" />
            </filter>
            <rect width="100%" height="100%" filter="url(#hb-sky)" />
          </svg>
        )}
      </div>
      {/* quiet at the edges and behind the words */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_95%_80%_at_50%_50%,rgba(11,9,7,0.12),rgba(11,9,7,0.72))]" />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(11,9,7,0.45),rgba(11,9,7,0)_22%,rgba(11,9,7,0)_78%,rgba(11,9,7,0.5))]" />
      {!f && (
        <span className="pointer-events-none absolute bottom-5 left-5 z-[6] rounded-full bg-gold/15 px-3 py-1 text-[0.6rem] uppercase tracking-[0.28em] text-gold-light/80 md:bottom-7 md:left-8">
          Background · B1-story-sky.png
        </span>
      )}
    </>
  );
}

/** the paintings are numbered like plates in a catalogue, in the order the story meets them */
const PLATES = new Map<AssetId, number>();
CHAPTERS.forEach((ch) => {
  if (ch.photo) return;
  const wall = ch.items.flatMap((it) => (it.kind === "image" ? [it] : [])).sort((a, b) => a.d.x - b.d.x);
  wall.forEach((it) => PLATES.set(it.id, PLATES.size + 1));
});

const D_W = 100; // desktop chapter width, vw
const M_W = 170; // mobile chapter width, vw

function place(ci: number, it: { d: Pos; m: Pos }, ratio?: number) {
  // an image's width: as asked, but never so wide that it grows taller than its `h`
  const width = (p: Pos, fallbackH: number) => {
    if (!p.w) return "auto";
    if (!ratio) return `${p.w}vw`;
    return `min(${p.w}vw, ${((p.h ?? fallbackH) * ratio).toFixed(2)}svh)`;
  };
  return {
    "--x": `${ci * D_W + it.d.x}vw`,
    "--y": `${it.d.y}svh`,
    "--w": width(it.d, 36),
    "--mx": `${ci * M_W + it.m.x}vw`,
    "--my": `${it.m.y}svh`,
    "--mw": width(it.m, 28),
  } as React.CSSProperties;
}
const POS = "absolute left-(--mx) top-(--my) w-(--mw) md:left-(--x) md:top-(--y) md:w-(--w)";

export default function Story() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const st = useRef<ScrollTrigger | null>(null);

  useEffect(() => {
    const sec = section.current;
    const tr = track.current;
    if (!sec || !tr) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      // the track's own width (500vw / 850vw), not its overflow: a long caption must not stretch the journey
      const travel = () => tr.offsetWidth - window.innerWidth;
      const move = gsap.to(tr, {
        x: () => -travel(),
        ease: "none",
        scrollTrigger: {
          trigger: sec,
          start: "top top",
          end: () => `+=${travel()}`,
          pin: true,
          scrub: 0.9,
          invalidateOnRefresh: true,
          // the music control (and the music, if she chose it) belongs to the story alone
          onToggle: (self) => useMusic.getState().setInStory(self.isActive),
          onUpdate: (self) => {
            if (bar.current) bar.current.style.transform = `scaleX(${self.progress})`;
            const active = Math.min(CHAPTERS.length - 1, Math.round(self.progress * (CHAPTERS.length - 1)));
            sec.querySelectorAll<HTMLElement>("[data-numeral]").forEach((n, k) => n.classList.toggle("is-on", k === active));
          },
        },
      });
      st.current = move.scrollTrigger ?? null;

      // the painted sky drifts behind the wall, far slower than the paintings
      const sky = sec.querySelector<HTMLElement>("[data-sky]");
      if (sky)
        gsap.to(sky, {
          x: () => -(sky.offsetWidth - window.innerWidth),
          ease: "none",
          scrollTrigger: { trigger: sec, start: "top top", end: () => `+=${travel()}`, scrub: 1.2, invalidateOnRefresh: true },
        });
      if (reduce) return;

      // every piece at its own depth — and exactly where it was placed when its own chapter is centred
      tr.querySelectorAll<HTMLElement>("[data-depth]").forEach((el) => {
        const d = parseFloat(el.dataset.depth || "1");
        if (d === 1) return;
        const pc = parseInt(el.dataset.ch || "0", 10) / (CHAPTERS.length - 1);
        const k = () => (d - 1) * travel() * 0.22;
        gsap.fromTo(
          el,
          { x: () => k() * pc },
          {
            x: () => -k() * (1 - pc),
            ease: "none",
            immediateRender: true,
            scrollTrigger: { trigger: sec, start: "top top", end: () => `+=${travel()}`, scrub: 0.9, invalidateOnRefresh: true },
          },
        );
      });

      // images open like a shutter as they arrive, and settle from a slight zoom. A piece near the
      // end of the wall never travels far left, so it finishes opening by the place where it comes to rest.
      const restsAt = (el: HTMLElement) => {
        const fig = el.parentElement as HTMLElement;
        return ((fig.offsetLeft - travel()) / window.innerWidth) * 100;
      };
      const until = (el: HTMLElement, pct: number) => () => `left ${Math.max(pct, restsAt(el) + 4).toFixed(1)}%`;
      tr.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
        const round = el.dataset.reveal === "round";
        gsap.fromTo(
          el,
          { clipPath: round ? "circle(0% at 50% 50%)" : "inset(0% 0% 0% 100%)" },
          { clipPath: round ? "circle(71% at 50% 50%)" : "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: el, containerAnimation: move, start: "left 100%", end: until(el, 58), scrub: true, invalidateOnRefresh: true } },
        );
        const inner = el.firstElementChild;
        if (inner) gsap.fromTo(inner, { scale: 1.28 }, { scale: 1, ease: "none", scrollTrigger: { trigger: el, containerAnimation: move, start: "left 100%", end: until(el, 35), scrub: true, invalidateOnRefresh: true } });
      });

      // the great titles rise word by word
      tr.querySelectorAll<HTMLElement>("[data-title]").forEach((el) => {
        gsap.fromTo(el.querySelectorAll(".st-w"), { yPercent: 110 }, { yPercent: 0, ease: "expo.out", duration: 1.3, stagger: 0.07, scrollTrigger: { trigger: el, containerAnimation: move, start: "left 88%", toggleActions: "play none none reverse" } });
      });
      tr.querySelectorAll<HTMLElement>("[data-fade]").forEach((el) => {
        gsap.fromTo(el, { opacity: 0, y: 24 }, { opacity: 1, y: 0, ease: "expo.out", duration: 1.2, scrollTrigger: { trigger: el, containerAnimation: move, start: "left 92%", toggleActions: "play none none reverse" } });
      });
    }, sec);
    // arriving from another page's "Our story" link
    let hashTimer = 0;
    if (location.hash === "#story") {
      hashTimer = window.setTimeout(() => {
        ScrollTrigger.refresh();
        const s = st.current;
        if (s) getLenis()?.scrollTo(s.start + 2, { immediate: true });
      }, 350);
    }
    return () => {
      clearTimeout(hashTimer);
      useMusic.getState().setInStory(false);
      ctx.revert();
    };
  }, []);

  /** jump to a chapter (the oval buttons and the numerals) */
  const goTo = (k: number) => {
    const s = st.current;
    if (!s) return;
    const y = s.start + ((s.end - s.start) * k) / (CHAPTERS.length - 1);
    getLenis()?.scrollTo(y, { duration: 1.6 });
  };

  return (
    <section ref={section} id="story" className="hb-grain relative h-[100svh] overflow-hidden bg-noir text-ivory" data-tone="dark" aria-label="The story of silk">
      <StorySky />
      <div ref={track} className="relative h-full w-[850vw] will-change-transform md:w-[500vw]">
        {/* the present is lit in emerald */}
        <div className="pointer-events-none absolute inset-y-0 left-[680vw] w-[170vw] bg-[radial-gradient(ellipse_at_35%_45%,rgba(12,59,44,0.34),transparent_65%)] md:left-[400vw] md:w-[100vw]" />
        {/* the hairline through everything */}
        <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-gold/20" />
        {/* great faint arcs */}
        {[0, 2, 4].map((c) => (
          <div
            key={c}
            className="pointer-events-none absolute left-(--mx) top-[4svh] h-[92svh] w-[150vw] rounded-[50%] border border-gold/15 md:left-(--x) md:w-[86vw]"
            style={{ "--x": `${c * D_W + 7}vw`, "--mx": `${c * M_W + 10}vw` } as React.CSSProperties}
          />
        ))}

        {CHAPTERS.map((ch, ci) => (
          <div key={ch.numeral} className="contents">
            {/* a giant outline numeral, like a seal on the wall */}
            <span
              className="font-royal pointer-events-none absolute left-(--mx) top-(--my) text-[34vw] italic leading-none text-transparent md:left-(--x) md:top-(--y) md:text-[17vw]"
              style={{ ...place(ci, ch.seal), WebkitTextStroke: "1px rgba(201,164,92,0.14)" } as React.CSSProperties}
              aria-hidden
            >
              {ch.numeral}
            </span>
            {ch.items.map((it, k) => {
              if (it.kind === "image") {
                const ratio = it.round ? 1 : assetRatio(it.id);
                return (
                  <figure key={k} className={POS} style={place(ci, it, ratio)} data-depth={it.depth ?? 1} data-ch={ci}>
                    <div data-reveal={it.round ? "round" : "rect"} className={`overflow-hidden ${it.round ? "rounded-full" : ""}`} style={{ aspectRatio: ratio }}>
                      <Media id={it.id} className="h-full w-full" round={it.round} alt={assetMeta(it.id).label} />
                    </div>
                    {/* a museum label beneath each piece on the wall */}
                    <figcaption data-fade className={`mt-2.5 flex flex-wrap items-baseline gap-x-2 gap-y-1 text-[0.6rem] md:flex-nowrap md:whitespace-nowrap uppercase tracking-[0.3em] text-gold-light/55 md:text-[0.6rem] ${it.round ? "justify-center" : ""}`}>
                      <span className="font-royal text-[0.62rem] normal-case italic tracking-normal text-gold/80">{ch.photo ? "Photograph" : `Plate ${PLATES.get(it.id)}`}</span>
                      <span className="h-px w-4 translate-y-[-0.2em] bg-gold/35" />
                      {assetMeta(it.id).label}
                    </figcaption>
                  </figure>
                );
              }
              const style = place(ci, it, it.kind === "cutout" ? assetRatio(it.id) : undefined);
              if (it.kind === "cutout")
                return (
                  <div key={k} className={`${POS} pointer-events-none z-[3]`} style={style} data-depth={it.depth ?? 1.3} data-ch={ci}>
                    <div style={{ aspectRatio: assetRatio(it.id), animation: `hb-float 7s ease-in-out ${it.delay ?? 0}s infinite` }}>
                      <Media id={it.id} className="h-full w-full !bg-transparent drop-shadow-[0_18px_28px_rgba(0,0,0,0.55)]" fit="contain" tint="transparent" alt="" />
                    </div>
                  </div>
                );
              if (it.kind === "title")
                return (
                  <h2
                    key={k}
                    data-title
                    className={`${POS} font-royal z-[2] max-w-[90vw] text-[11.5vw] uppercase italic leading-[0.95] md:max-w-none md:whitespace-nowrap md:text-[clamp(2.4rem,5.4vw,6.6rem)]`}
                    style={style}
                  >
                    {ch.title.split(" ").map((w, j) => (
                      <span key={j} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
                        <span className="st-w inline-block pr-[0.22em]">{w}</span>
                      </span>
                    ))}
                  </h2>
                );
              if (it.kind === "intro")
                return (
                  <p key={k} data-fade className={`${POS} z-[2] text-[3.9vw] font-medium leading-snug text-ivory/90 md:text-[clamp(0.85rem,1.05vw,1.05rem)]`} style={style}>
                    {ch.intro}
                  </p>
                );
              if (it.kind === "side")
                return (
                  <p key={k} data-fade className={`${POS} z-[2] text-[3.6vw] leading-relaxed text-ivory/65 md:text-[clamp(0.8rem,0.95vw,0.98rem)]`} style={style}>
                    {ch.side}
                  </p>
                );
              // the oval on the hairline
              return (
                <div key={k} className={`${POS} z-[2] -translate-y-1/2`} style={style}>
                  {ch.cta.href ? (
                    <Link href={ch.cta.href} className="hb-oval bg-noir text-gold-light hover:bg-gold-light hover:text-noir" data-cursor>
                      {ch.cta.label}
                    </Link>
                  ) : (
                    <button onClick={() => goTo(ci + 1)} className="hb-oval bg-noir text-ivory/85 hover:text-gold-light" aria-label={`${ch.cta.label} — next chapter`}>
                      {ch.cta.label}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* where you are in the story */}
      <div className="pointer-events-none absolute inset-x-0 bottom-5 z-[5] flex justify-center md:bottom-7">
        <div className="pointer-events-auto flex items-center gap-4 md:gap-6">
          {CHAPTERS.map((ch, k) => (
            <button
              key={ch.numeral}
              data-numeral
              onClick={() => goTo(k)}
              className="font-royal text-[0.78rem] italic text-ivory/35 transition-colors duration-500 hover:text-ivory/80 [&.is-on]:text-gold-light"
              aria-label={`Chapter ${ch.numeral}: ${ch.title}`}
            >
              {ch.numeral}
            </button>
          ))}
        </div>
      </div>
      <div className="absolute inset-x-[18vw] bottom-0 z-[5] h-px bg-ivory/10 md:inset-x-[38vw]">
        <div ref={bar} className="h-full origin-left bg-gold-light" style={{ transform: "scaleX(0)" }} />
      </div>
    </section>
  );
}
