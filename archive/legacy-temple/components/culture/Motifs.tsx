"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

/**
 * The motifs woven into South Indian silk, each drawn in zari line-art that
 * stitches itself when it comes into view, with what it means. Knowing the
 * meaning is what turns a pattern into something you feel.
 */
const MOTIFS: { name: string; native: string; meaning: string; paths: string[] }[] = [
  {
    name: "Annapakshi",
    native: "அன்னப்பட்சி",
    meaning: "The celestial swan, Saraswati's vehicle — a sign of grace, wisdom and protection, woven into borders and pallus.",
    paths: [
      "M30 92 C40 70 70 66 92 74 C112 82 120 96 104 104 C88 112 52 110 30 92 Z",
      "M92 74 C96 56 88 40 76 34 C66 28 60 34 64 42 C68 50 78 46 76 38",
      "M64 42 L54 40 L62 46",
      "M104 104 C118 100 128 88 124 74 C134 84 132 100 122 108",
      "M46 94 C60 88 78 88 92 94 M52 100 C66 96 80 96 94 100",
      "M70 34 C66 24 72 16 80 18",
    ],
  },
  {
    name: "Mayil",
    native: "மயில்",
    meaning: "The peacock — beauty, majesty and joy. Its blue gives Kanchi its proudest colour.",
    paths: [
      "M66 104 C58 92 60 76 70 70 C76 66 80 58 78 48 C76 40 70 40 70 46",
      "M70 46 L62 44 L70 50",
      "M70 70 C86 70 98 84 96 100 C94 110 80 112 66 104 Z",
      "M96 100 C112 92 124 74 122 52 M96 104 C120 104 136 90 140 70 M92 108 C114 116 134 108 144 92",
      "M122 52 m-5 0 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0 M140 70 m-5 0 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0 M144 92 m-5 0 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0",
      "M74 40 L72 32 M78 40 L80 32 M76 40 L76 30",
    ],
  },
  {
    name: "Manga",
    native: "மாங்காய்",
    meaning: "The mango — fertility, abundance and plenty. The paisley's South Indian name is simply 'mango'.",
    paths: [
      "M80 120 C44 118 34 84 52 62 C66 46 92 46 102 30 C110 54 116 72 112 90 C108 108 96 120 80 120 Z",
      "M80 108 C58 106 52 84 64 70 C74 60 90 60 96 50 C100 66 102 78 98 90 C94 102 88 108 80 108 Z",
      "M78 96 m-6 0 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0",
    ],
  },
  {
    name: "Rudraksham",
    native: "ருத்ராட்சம்",
    meaning: "Rows of rudraksha beads — devotion and protection, a quiet prayer running along the border.",
    paths: [
      "M20 80 H140",
      ...[30, 52, 74, 96, 118].map((x) => `M${x} 80 m-9 0 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0 M${x - 5} 80 H${x + 5} M${x} 75 V85`),
      "M20 60 H140 M20 100 H140",
    ],
  },
  {
    name: "Kattam",
    native: "கட்டம்",
    meaning: "Checks — order, balance and everyday prosperity. Bold kattam is the soul of Chettinad and Kanchi alike.",
    paths: ["M30 30 H130 V130 H30 Z", "M30 63 H130 M30 96 H130 M63 30 V130 M96 30 V130", "M46 46 m-4 0 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0 M80 80 m-4 0 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0 M113 113 m-4 0 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0"],
  },
  {
    name: "Gopuram",
    native: "கோபுரம்",
    meaning: "The temple tower border — the temple carried on the body, a blessing woven edge to edge.",
    paths: ["M20 120 H140", "M30 120 L42 90 L54 120 M54 120 L66 90 L78 120 M78 120 L90 90 L102 120 M102 120 L114 90 L126 120", "M36 105 H48 M60 105 H72 M84 105 H96 M108 105 H120", "M42 90 V84 M66 90 V84 M90 90 V84 M114 90 V84"],
  },
];

/**
 * Read like a page of a weaver's pattern book: one motif drawn large in zari,
 * its name in the weaver's own script, and the wish it carries. No boxes.
 */
export default function Motifs() {
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  const art = useRef<SVGGElement>(null);
  const root = useRef<HTMLElement>(null);
  const m = MOTIFS[i];

  // the motif stitches itself every time it changes
  useEffect(() => {
    const g = art.current;
    if (!g) return;
    const ps = g.querySelectorAll<SVGPathElement>("path");
    const tw = gsap.fromTo(
      ps,
      { strokeDasharray: (_: number, p: SVGPathElement) => p.getTotalLength(), strokeDashoffset: (_: number, p: SVGPathElement) => p.getTotalLength() },
      { strokeDashoffset: 0, duration: 1.8, ease: "power2.inOut", stagger: 0.12 },
    );
    return () => {
      tw.kill();
    };
  }, [i]);

  // turn the pages slowly on its own while it is on screen, until someone chooses
  useEffect(() => {
    if (!auto) return;
    let on = false;
    const io = new IntersectionObserver(([e]) => (on = e.isIntersecting), { threshold: 0.4 });
    if (root.current) io.observe(root.current);
    const id = setInterval(() => on && setI((k) => (k + 1) % MOTIFS.length), 4200);
    return () => {
      clearInterval(id);
      io.disconnect();
    };
  }, [auto]);

  return (
    <section ref={root} id="motifs" className="relative overflow-hidden bg-[#120a05] px-6 py-28 md:px-16 md:py-40">
      <div className="absolute inset-0 bg-cover bg-center opacity-[0.1] blur-[2px]" style={{ backgroundImage: "url(/media/img/f-zari-purple.jpg)" }} />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_50%,rgba(216,173,90,0.12),transparent_55%)]" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <p className="text-[0.62rem] uppercase tracking-[0.45em] text-zari">Read the silk</p>
          <h2 className="font-display mt-4 max-w-xl text-[clamp(2.4rem,5vw,4.6rem)] font-light leading-[1.02]">
            Every motif is <span className="italic text-zari-shine">a wish, woven.</span>
          </h2>
          <div className="relative mt-10 aspect-square w-full max-w-[520px]">
            {/* a faint kolam of dots the motif is drawn over */}
            <div className="absolute inset-0 rounded-full opacity-[0.16] [background-image:radial-gradient(#f3d89a_1px,transparent_1.2px)] [background-size:22px_22px] [mask-image:radial-gradient(circle,black_45%,transparent_70%)]" />
            <svg viewBox="0 0 160 150" className="relative h-full w-full" fill="none" aria-label={m.name}>
              <defs>
                <linearGradient id="mz" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="160" y2="150">
                  <stop offset="0" stopColor="#f6dc9a" />
                  <stop offset="0.5" stopColor="#c08a35" />
                  <stop offset="1" stopColor="#fff1c4" />
                </linearGradient>
                <filter id="mzglow">
                  <feGaussianBlur stdDeviation="1.2" result="b" />
                  <feMerge>
                    <feMergeNode in="b" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              <g key={i} ref={art} stroke="url(#mz)" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" filter="url(#mzglow)">
                {m.paths.map((d, k) => (
                  <path key={k} d={d} />
                ))}
              </g>
            </svg>
          </div>
        </div>

        <div>
          <div key={i} className="min-h-[11rem] animate-[fadeUp_0.9s_var(--ease-silk)_both]">
            <p className="text-3xl text-zari/85">{m.native}</p>
            <p className="font-display mt-1 text-5xl font-light md:text-6xl">{m.name}</p>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-ivory/70">{m.meaning}</p>
          </div>
          <ol className="mt-12 border-t border-ivory/10" role="tablist" aria-label="Motifs">
            {MOTIFS.map((k, j) => (
              <li key={k.name} className="border-b border-ivory/10">
                <button
                  role="tab"
                  aria-selected={j === i}
                  onClick={() => {
                    setAuto(false);
                    setI(j);
                  }}
                  onPointerEnter={() => {
                    setAuto(false);
                    setI(j);
                  }}
                  className="group flex w-full items-baseline gap-6 py-4 text-left"
                >
                  <span className={`text-[0.6rem] tracking-[0.3em] transition-colors ${j === i ? "text-zari" : "text-ivory/30"}`}>0{j + 1}</span>
                  <span className={`font-display text-2xl transition-all duration-500 md:text-3xl ${j === i ? "translate-x-2 text-ivory" : "text-ivory/40 group-hover:text-ivory/70"}`}>{k.name}</span>
                  <span className={`ml-auto text-sm transition-colors ${j === i ? "text-zari/80" : "text-ivory/25"}`}>{k.native}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
