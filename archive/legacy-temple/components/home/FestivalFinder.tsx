"use client";

import { useState } from "react";
import { PRODUCTS, type Occasion } from "@/lib/catalog";
import Link from "next/link";
import ProductCard from "@/components/product/ProductCard";

/** Pick a moment, get the sarees woven for it. Each occasion has its own little emblem. */
export const OCCASIONS: { id: Occasion; label: string; line: string; color: string; icon: React.ReactNode }[] = [
  {
    id: "wedding",
    label: "Wedding",
    line: "Heirloom silks for the muhurtham",
    color: "#a3142a",
    icon: (
      <g>
        <circle cx="20" cy="20" r="9" />
        <circle cx="28" cy="20" r="9" />
      </g>
    ),
  },
  {
    id: "pongal",
    label: "Pongal",
    line: "Sunlit colours for the harvest",
    color: "#e0a526",
    icon: (
      <g>
        <path d="M10 22 Q24 38 38 22 Z" />
        <path d="M14 22 Q16 14 20 16 Q22 8 26 14 Q30 10 34 22" />
      </g>
    ),
  },
  {
    id: "onam",
    label: "Onam",
    line: "Kasavu gold and pookalam petals",
    color: "#3f8f2a",
    icon: (
      <g>
        {Array.from({ length: 8 }, (_, i) => (
          <ellipse key={i} cx="24" cy="14" rx="3.5" ry="7" transform={`rotate(${i * 45} 24 24)`} />
        ))}
        <circle cx="24" cy="24" r="4" />
      </g>
    ),
  },
  {
    id: "diwali",
    label: "Diwali",
    line: "Silks that glow like the diya",
    color: "#ff9b3d",
    icon: (
      <g>
        <path d="M10 28 Q24 40 38 28 Z" />
        <path d="M24 26 Q18 18 24 8 Q30 18 24 26 Z" />
      </g>
    ),
  },
  {
    id: "daily",
    label: "Everyday",
    line: "Handloom cotton for the days between",
    color: "#1f2c5c",
    icon: (
      <g>
        <rect x="10" y="12" width="28" height="24" rx="2" />
        <path d="M10 20 H38 M10 28 H38 M19 12 V36 M29 12 V36" />
      </g>
    ),
  },
  {
    id: "office",
    label: "Office",
    line: "Light silks, easy all day",
    color: "#0f4a35",
    icon: (
      <g>
        <rect x="12" y="16" width="24" height="18" rx="2" />
        <path d="M19 16 V12 H29 V16" />
      </g>
    ),
  },
];

/**
 * The occasion edit: pick the moment, and four silks are laid out for it on ivory,
 * the way a family lays sarees out on a bed to choose. Fewer, chosen pieces.
 */
export default function FestivalFinder() {
  const [occ, setOcc] = useState<Occasion>("wedding");
  const current = OCCASIONS.find((o) => o.id === occ)!;
  const all = PRODUCTS.filter((p) => p.occasions.includes(occ));
  const products = all.slice(0, 4);
  return (
    <section id="festivals" className="relative overflow-hidden bg-ivory py-28 text-ink md:py-40" data-tone="light">
      <div className="pointer-events-none absolute inset-0 transition-[background] duration-1000" style={{ background: `radial-gradient(ellipse at 50% 0%, ${current.color}1f, transparent 55%)` }} />
      <div className="relative z-10 px-6 md:px-16">
        <div className="grid items-end gap-8 md:grid-cols-[1.4fr_1fr]">
          <h2 className="font-display text-[clamp(2.4rem,5.5vw,5rem)] font-light leading-[1.02]">
            Every festival has <span className="italic text-maroon">its own silk.</span>
          </h2>
          <p className="max-w-sm leading-relaxed text-ink/60 md:justify-self-end">
            <span className="mb-3 block text-[0.62rem] uppercase tracking-[0.45em] text-maroon/70">The Occasion Edit</span>
            Choose the day you are dressing for. We lay out the silks woven for it.
          </p>
        </div>
        <div className="mt-14 flex flex-wrap gap-x-10 gap-y-4 border-b border-ink/10" role="tablist" aria-label="Occasions">
          {OCCASIONS.map((o) => {
            const on = o.id === occ;
            return (
              <button
                key={o.id}
                role="tab"
                aria-selected={on}
                onClick={() => setOcc(o.id)}
                className={`group relative -mb-px flex items-center gap-3 border-b py-4 transition-colors duration-500 ${on ? "border-maroon text-ink" : "border-transparent text-ink/45 hover:text-ink/80"}`}
              >
                <svg viewBox="0 0 48 48" className="h-6 w-6" fill="none" stroke={on ? o.color : "currentColor"} strokeWidth="2" strokeLinejoin="round">
                  {o.icon}
                </svg>
                <span className="text-[0.68rem] uppercase tracking-[0.3em]">{o.label}</span>
              </button>
            );
          })}
        </div>
        <p key={occ} className="font-display mt-8 animate-[fadeUp_0.8s_var(--ease-silk)_both] text-2xl italic text-ink/60">
          {current.line}
        </p>
      </div>

      <div key={occ} className="relative z-10 mt-16 grid grid-cols-2 gap-x-5 gap-y-16 px-6 md:gap-x-10 md:gap-y-20 md:px-16 lg:grid-cols-4">
        {products.map((p, i) => (
          <div key={p.slug} className={`animate-[fadeUp_1s_var(--ease-silk)_both] ${i % 2 ? "lg:mt-28" : ""}`} style={{ animationDelay: `${i * 0.08}s` }}>
            <ProductCard product={p} tone="light" className="w-full" />
          </div>
        ))}
      </div>
      <div className="relative z-10 mt-20 flex justify-center">
        <Link href={`/collection?occasion=${occ}`} className="group inline-flex items-center gap-4 text-[0.65rem] uppercase tracking-[0.4em] text-ink" data-cursor>
          <span className="h-px w-10 bg-ink/50 transition-all duration-500 group-hover:w-16 group-hover:bg-maroon" />
          {all.length > products.length ? `All ${all.length} silks for ${current.label}` : "The whole collection"}
          <span className="h-px w-10 bg-ink/50 transition-all duration-500 group-hover:w-16 group-hover:bg-maroon" />
        </Link>
      </div>
    </section>
  );
}
