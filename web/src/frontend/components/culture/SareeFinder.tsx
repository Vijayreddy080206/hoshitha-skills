"use client";

import { useMemo, useState } from "react";
import type { Product } from "@/shared/catalog";
import ProductTile from "@/frontend/components/product/ProductTile";
import { useShopPieces } from "@/frontend/state/live";

/**
 * "Not sure where to begin?" — three gentle questions instead of a wall of products.
 * Fewer, better choices feel easier and more personal than endless scrolling.
 */
type Q = { q: string; options: { label: string; sub: string; score: (p: Product) => number }[] };

const has = (p: Product, ...o: string[]) => (o.some((x) => (p.occasions as string[]).includes(x)) ? 3 : 0);
const radiant = (p: Product) => ["ruby", "pink", "saffron", "gold"].includes(p.colourFamily);
const regal = (p: Product) => ["emerald", "blue", "maroon"].includes(p.colourFamily);
const serene = (p: Product) => ["ivory", "pink"].includes(p.colourFamily) || /pista|ivory|blush/i.test(p.colour);

const QUESTIONS: Q[] = [
  {
    q: "What is the occasion?",
    options: [
      { label: "My wedding", sub: "Muhurtham, reception", score: (p) => has(p, "bridal") * 2 },
      { label: "A celebration", sub: "Festivals, family functions", score: (p) => has(p, "festive", "reception") },
      { label: "Work & poojas", sub: "Elegant, easy all day", score: (p) => has(p, "office") * 1.5 },
      { label: "Every day", sub: "Soft and breathable", score: (p) => has(p, "everyday") * 1.5 },
    ],
  },
  {
    q: "How do you want to feel?",
    options: [
      { label: "Radiant", sub: "Ruby, rani pink, saffron, gold", score: (p) => (radiant(p) ? 3 : 0) },
      { label: "Regal", sub: "Emerald, sapphire, maroon", score: (p) => (regal(p) ? 3 : 0) },
      { label: "Serene", sub: "Ivory, blush, pastels", score: (p) => (serene(p) ? 3 : 0) },
    ],
  },
  {
    q: "What feels right to spend?",
    options: [
      { label: "Under ₹5,000", sub: "Handloom and light silks", score: (p) => (p.price < 5000 ? 4 : -4) },
      { label: "₹5,000 – ₹30,000", sub: "Silk for celebrations", score: (p) => (p.price >= 5000 && p.price <= 30000 ? 4 : -2) },
      { label: "₹30,000 and above", sub: "Heirloom and bridal", score: (p) => (p.price > 30000 ? 4 : -2) },
    ],
  },
];

export default function SareeFinder() {
  const [answers, setAnswers] = useState<number[]>([]);
  const step = answers.length;
  const done = step >= QUESTIONS.length;
  const pieces = useShopPieces();
  const results = useMemo(() => {
    if (!done) return [];
    return [...pieces]
      .map((p) => ({ p, s: answers.reduce((sum, a, qi) => sum + QUESTIONS[qi].options[a].score(p), 0) + p.stock * 0.01 }))
      .sort((a, b) => b.s - a.s)
      .slice(0, 3)
      .map((x) => x.p);
  }, [answers, done, pieces]);

  return (
    <section id="finder" className="relative bg-[rgba(0,0,0,0.38)] px-6 py-24 text-ivory md:px-[6vw] md:py-32" data-tone="dark">
      {/* a darker alcove inside whichever room it sits in, framed in gold */}
      <div className="pointer-events-none absolute inset-5 border border-gold/20 md:inset-8" />
      <div className="pointer-events-none absolute inset-[26px] border border-gold/10 md:inset-[38px]" />
      <div className="relative mx-auto max-w-6xl">
        <p className="text-[0.62rem] uppercase tracking-[0.45em] text-gold">Not sure where to begin?</p>
        <h2 className="font-royal mt-5 max-w-3xl text-[clamp(2.2rem,4.6vw,4.4rem)] italic leading-[1.02]">
          Three questions. <span className="text-gold-foil">One piece that is yours.</span>
        </h2>
        <div className="mt-10 flex gap-2">
          {QUESTIONS.map((_, i) => (
            <span key={i} className={`h-px w-20 transition-colors duration-500 ${i < step ? "bg-gold" : i === step ? "bg-gold/50" : "bg-ivory/15"}`} />
          ))}
        </div>

        {!done ? (
          <div key={step} className="mt-10 animate-[fadeUp_0.8s_var(--ease-silk)_both]">
            <p className="font-serif text-3xl text-ivory/90 md:text-4xl">{QUESTIONS[step].q}</p>
            <div className="mt-8 border-t border-ivory/10">
              {QUESTIONS[step].options.map((o, i) => (
                <button key={o.label} onClick={() => setAnswers((a) => [...a, i])} className="group flex w-full items-baseline gap-6 border-b border-ivory/10 py-5 text-left md:py-6" data-cursor>
                  <span className="font-royal text-[0.75rem] italic text-ivory/35 transition-colors group-hover:text-gold">{["I", "II", "III", "IV"][i]}</span>
                  <span className="font-serif text-3xl font-light transition-transform duration-700 ease-[var(--ease-silk)] group-hover:translate-x-3 md:text-5xl">{o.label}</span>
                  <span className="ml-auto hidden text-[0.62rem] uppercase tracking-[0.3em] text-ivory/45 sm:block">{o.sub}</span>
                  <span className="text-gold opacity-0 transition-all duration-500 group-hover:translate-x-1 group-hover:opacity-100">→</span>
                </button>
              ))}
            </div>
            {step > 0 && (
              <button onClick={() => setAnswers((a) => a.slice(0, -1))} className="mt-6 text-[0.62rem] uppercase tracking-[0.35em] text-ivory/50 hover:text-gold-light">
                ← Back
              </button>
            )}
          </div>
        ) : (
          <div className="mt-10 animate-[fadeUp_0.8s_var(--ease-silk)_both]">
            <p className="font-serif text-3xl text-ivory/90">Chosen for you</p>
            <div className="mt-10 grid gap-x-8 gap-y-14 sm:grid-cols-3">
              {results.map((p, i) => (
                <div key={p.slug} className="animate-[fadeUp_1s_var(--ease-silk)_both]" style={{ animationDelay: `${i * 0.12}s` }}>
                  <ProductTile product={p} />
                </div>
              ))}
            </div>
            <button onClick={() => setAnswers([])} className="hb-oval mt-12 text-gold-light hover:bg-gold-light hover:text-noir">
              Start again
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
