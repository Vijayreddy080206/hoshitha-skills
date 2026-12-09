"use client";

import { useEffect, useRef, useState } from "react";
import { useShop } from "@/lib/shop";

/**
 * When a saree goes into the bag, a few jasmine (malli poo) flowers fall —
 * the way they are showered at every South Indian blessing. A small, warm
 * moment at the peak of the journey.
 */
type Flower = { id: number; x: number; dx: number; rot: number; delay: number; dur: number; s: number };

export default function JasmineShower() {
  const count = useShop((s) => s.bag.reduce((n, b) => n + b.qty, 0));
  const prev = useRef<number | null>(null);
  const [flowers, setFlowers] = useState<Flower[]>([]);
  const [note, setNote] = useState(false);

  useEffect(() => {
    if (prev.current !== null && count > prev.current) {
      const now = Date.now();
      setFlowers(
        Array.from({ length: 26 }, (_, i) => ({
          id: now + i,
          x: Math.random() * 100,
          dx: (Math.random() - 0.5) * 160,
          rot: 180 + Math.random() * 540,
          delay: Math.random() * 0.6,
          dur: 2.4 + Math.random() * 1.6,
          s: 0.7 + Math.random() * 0.7,
        })),
      );
      setNote(true);
      const t1 = setTimeout(() => setFlowers([]), 4800);
      const t2 = setTimeout(() => setNote(false), 2600);
      prev.current = count;
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }
    prev.current = count;
  }, [count]);

  return (
    <div className="pointer-events-none fixed inset-0 z-[95] overflow-hidden" aria-hidden>
      {flowers.map((f) => (
        <svg
          key={f.id}
          width={26 * f.s}
          height={26 * f.s}
          viewBox="0 0 26 26"
          className="absolute top-0"
          style={{ left: `${f.x}%`, animation: `hb-fall ${f.dur}s cubic-bezier(.3,.1,.6,1) ${f.delay}s both`, ["--dx" as string]: `${f.dx}px`, ["--rot" as string]: `${f.rot}deg` }}
        >
          {Array.from({ length: 5 }, (_, k) => (
            <ellipse key={k} cx="13" cy="7" rx="3.4" ry="6" fill="#fbf8ef" stroke="#e8dfc6" strokeWidth="0.5" transform={`rotate(${k * 72} 13 13)`} />
          ))}
          <circle cx="13" cy="13" r="2.2" fill="#f3e6a8" />
        </svg>
      ))}
      <div className={`absolute left-1/2 top-24 -translate-x-1/2 rounded-full border border-zari/40 bg-ink/80 px-6 py-3 text-[0.68rem] uppercase tracking-[0.35em] text-zari-light backdrop-blur transition-all duration-700 ${note ? "translate-y-0 opacity-100" : "-translate-y-4 opacity-0"}`}>
        Blessed with jasmine · added to your bag
      </div>
    </div>
  );
}
