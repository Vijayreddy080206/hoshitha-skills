"use client";

import { useMemo, useState } from "react";
import { PRODUCTS, type Product } from "@/lib/catalog";
import ProductCard from "@/components/product/ProductCard";

/**
 * "Find your saree" — three gentle questions instead of a wall of products.
 * Fewer, better choices feel easier and more personal than endless scrolling.
 */
type Q = { q: string; options: { label: string; sub: string; score: (p: Product) => number }[] };

const has = (p: Product, ...o: string[]) => (o.some((x) => (p.occasions as string[]).includes(x)) ? 3 : 0);
const warm = (p: Product) => /red|ruby|kumkum|rani|pink|mustard|turmeric|orange|magenta|violet/i.test(p.colour);
const calm = (p: Product) => /ivory|lavender|sky|kasavu|gold kasavu|cream/i.test(p.colour);
const deep = (p: Product) => /blue|indigo|teal|peacock|green|violet/i.test(p.colour);

const QUESTIONS: Q[] = [
  {
    q: "What is the moment?",
    options: [
      { label: "My wedding", sub: "Muhurtham, reception", score: (p) => has(p, "wedding") * 2 },
      { label: "A festival", sub: "Pongal, Onam, Diwali", score: (p) => has(p, "pongal", "onam", "diwali") },
      { label: "Work & poojas", sub: "Elegant, easy all day", score: (p) => has(p, "office") * 1.5 },
      { label: "Every day", sub: "Soft, breathable", score: (p) => has(p, "daily") * 1.5 },
    ],
  },
  {
    q: "How do you want to feel?",
    options: [
      { label: "Radiant", sub: "Reds, golds, rani pink", score: (p) => (warm(p) ? 3 : 0) },
      { label: "Regal", sub: "Peacock, indigo, emerald", score: (p) => (deep(p) ? 3 : 0) },
      { label: "Serene", sub: "Ivory, lavender, pastel", score: (p) => (calm(p) ? 3 : 0) },
    ],
  },
  {
    q: "What feels right to spend?",
    options: [
      { label: "Under ₹5,000", sub: "Handloom cottons", score: (p) => (p.price < 5000 ? 4 : -4) },
      { label: "₹5,000 – ₹20,000", sub: "Silk for celebrations", score: (p) => (p.price >= 5000 && p.price <= 20000 ? 4 : -2) },
      { label: "₹20,000 and above", sub: "Heirloom silks", score: (p) => (p.price > 20000 ? 4 : -2) },
    ],
  },
];

export default function SareeFinder() {
  const [answers, setAnswers] = useState<number[]>([]);
  const step = answers.length;
  const done = step >= QUESTIONS.length;
  const results = useMemo(() => {
    if (!done) return [];
    return [...PRODUCTS]
      .map((p) => ({ p, s: answers.reduce((sum, a, qi) => sum + QUESTIONS[qi].options[a].score(p), 0) + p.stock * 0.01 }))
      .sort((a, b) => b.s - a.s)
      .slice(0, 3)
      .map((x) => x.p);
  }, [answers, done]);

  return (
    <section id="finder" className="relative overflow-hidden bg-[radial-gradient(ellipse_at_50%_0%,#3a0a12,#140a05_65%)] px-6 py-28 md:px-16 md:py-36">
      <p className="text-[0.62rem] uppercase tracking-[0.45em] text-zari">Find your saree</p>
      <h2 className="font-display mt-4 max-w-3xl text-[clamp(2.4rem,5.5vw,4.8rem)] font-light leading-[1.02]">
        Three questions. <span className="italic text-zari-shine">One saree that is yours.</span>
      </h2>
      <div className="mt-10 flex gap-2">
        {QUESTIONS.map((_, i) => (
          <span key={i} className={`h-px w-20 transition-colors duration-500 ${i < step ? "bg-zari" : i === step ? "bg-zari/40" : "bg-ivory/10"}`} />
        ))}
      </div>

      {!done ? (
        <div key={step} className="mt-10 animate-[fadeUp_0.8s_var(--ease-silk)_both]">
          <p className="font-display text-3xl text-ivory/90 md:text-4xl">{QUESTIONS[step].q}</p>
          <div className="mt-8 border-t border-ivory/10">
            {QUESTIONS[step].options.map((o, i) => (
              <button
                key={o.label}
                onClick={() => setAnswers((a) => [...a, i])}
                className="group flex w-full items-baseline gap-6 border-b border-ivory/10 py-5 text-left md:py-6"
                data-cursor
              >
                <span className="text-[0.6rem] tracking-[0.3em] text-ivory/30 transition-colors group-hover:text-zari">0{i + 1}</span>
                <span className="font-display text-3xl font-light transition-transform duration-700 ease-[var(--ease-silk)] group-hover:translate-x-3 md:text-5xl">{o.label}</span>
                <span className="ml-auto hidden text-[0.62rem] uppercase tracking-[0.3em] text-ivory/45 sm:block">{o.sub}</span>
                <span className="text-zari opacity-0 transition-all duration-500 group-hover:translate-x-1 group-hover:opacity-100">→</span>
              </button>
            ))}
          </div>
          {step > 0 && (
            <button onClick={() => setAnswers((a) => a.slice(0, -1))} className="mt-6 text-[0.62rem] uppercase tracking-[0.35em] text-ivory/50 hover:text-zari-light">
              ← Back
            </button>
          )}
        </div>
      ) : (
        <div className="mt-10 animate-[fadeUp_0.8s_var(--ease-silk)_both]">
          <p className="font-display text-3xl text-ivory/90">Chosen for you</p>
          <div className="mt-14 grid gap-x-12 gap-y-16 sm:grid-cols-2 lg:grid-cols-3 lg:px-16">
            {results.map((p, i) => (
              <div key={p.slug} className={`animate-[fadeUp_1s_var(--ease-silk)_both] ${i === 1 ? "lg:-mt-10" : "lg:mt-10"}`} style={{ animationDelay: `${i * 0.12}s` }}>
                <ProductCard product={p} className="w-full" size={i === 1 ? "lg" : "md"} />
              </div>
            ))}
          </div>
          <button onClick={() => setAnswers([])} className="mt-8 rounded-full border border-zari/40 px-6 py-3 text-[0.62rem] uppercase tracking-[0.35em] text-zari-light hover:bg-zari hover:text-ink">
            Start again
          </button>
        </div>
      )}
    </section>
  );
}
