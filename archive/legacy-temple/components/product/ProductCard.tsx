"use client";

import { View } from "@react-three/drei";
import { useEffect, useRef } from "react";
import { inr, type Product, weaveById } from "@/lib/catalog";
import { useShop } from "@/lib/shop";
import { useExperience } from "@/lib/experience";
import SilkPhoto, { type SilkPhotoControl } from "@/components/three/SilkPhoto";
import { useCurtain } from "@/components/chrome/Curtain";

/**
 * A saree shown the way a deity is shown in a temple: in an arched niche,
 * outlined in a single line of zari. One frame and one grade for every photo,
 * so the collection reads as a collection, not a catalogue.
 */
export default function ProductCard({
  product,
  tone = "dark",
  className,
  size = "md",
}: {
  product: Product;
  tone?: "dark" | "light";
  className?: string;
  size?: "md" | "lg";
}) {
  const control = useRef<SilkPhotoControl>({ hover: 0, pointer: [0.5, 0.5], reveal: 0 });
  const frame = useRef<HTMLDivElement>(null);
  // the photo unfurls the first time the card comes into view
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          control.current.reveal = 1;
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const tier = useExperience((s) => s.tier);
  const wish = useShop((s) => s.wishlist.includes(product.slug));
  const compare = useShop((s) => s.compare.includes(product.slug));
  const toggleWish = useShop((s) => s.toggleWish);
  const toggleCompare = useShop((s) => s.toggleCompare);
  const go = useCurtain((s) => s.go);
  const weave = weaveById(product.weave);
  const dark = tone === "dark";
  const open = () => go(`/saree/${product.slug}`, weave.theme.bg);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    control.current.pointer = [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height];
  };

  const spandrel = `grid h-9 w-9 place-items-center rounded-full transition duration-500 ${dark ? "text-ivory/60 hover:text-zari-light" : "text-ink/55 hover:text-maroon"}`;

  return (
    <article className={`group relative ${className ?? "w-[70vw] shrink-0 sm:w-[300px]"}`}>
      <div
        className="relative aspect-[3/4.4] cursor-pointer"
        ref={frame}
        onPointerEnter={() => (control.current.hover = 1)}
        onPointerLeave={() => (control.current.hover = 0)}
        onPointerMove={onMove}
        onClick={open}
        data-cursor
        role="link"
        aria-label={`${product.name}, ${inr(product.price)}`}
        tabIndex={0}
        onKeyDown={(e) => e.key === "Enter" && open()}
      >
        {/* the real photo, for search engines and as the no-WebGL fallback */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.images[0]}
          alt={`${product.name} — ${product.colour}`}
          loading="lazy"
          className={`arch-mask absolute inset-0 h-full w-full object-cover ${tier > 0 ? "opacity-0" : ""}`}
        />
        {tier > 0 && (
          <View className="absolute inset-0">
            <SilkPhoto src={product.images[0]} control={control} shape="arch" />
          </View>
        )}
        {/* a lotus-bud finial crowns the niche */}
        <svg viewBox="0 0 24 30" className="pointer-events-none absolute left-1/2 top-0 z-[6] h-6 w-5 -translate-x-1/2 -translate-y-[85%] text-zari transition-transform duration-700 group-hover:-translate-y-[105%]" aria-hidden>
          <path d="M12 2c3 5 5 9 5 13a5 5 0 0 1-10 0c0-4 2-8 5-13z" fill="currentColor" opacity="0.9" />
          <path d="M5 22h14M8 26h8" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      </div>

      {/* the spandrels either side of the arch hold the quiet actions */}
      <div className="pointer-events-none absolute left-0 top-0 z-[7] flex w-full justify-between">
        <button onClick={() => toggleCompare(product.slug)} aria-pressed={compare} aria-label="Compare" title="Add to compare" className={`pointer-events-auto ${spandrel} ${compare ? "!text-zari" : "opacity-0 group-hover:opacity-100 focus:opacity-100"}`}>
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.3}>
            <path d="M7 7h12l-3-3M17 17H5l3 3" />
          </svg>
        </button>
        <button onClick={() => toggleWish(product.slug)} aria-pressed={wish} aria-label="Wishlist" className={`pointer-events-auto ${spandrel} ${wish ? "!text-kumkum" : ""}`}>
          <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill={wish ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.3}>
            <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
          </svg>
        </button>
      </div>

      <div className="mt-6 text-center">
        {/* Indic scripts must never be letter-spaced: it breaks their conjuncts */}
        <p className={`text-[0.8rem] ${dark ? "text-zari/80" : "text-maroon/70"}`}>{weave.native}</p>
        <h3 className={`font-display mt-2 leading-tight ${size === "lg" ? "text-[2rem]" : "text-[1.55rem]"} ${dark ? "text-ivory" : "text-ink"}`}>
          <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-[position:50%_100%] bg-no-repeat transition-[background-size] duration-700 group-hover:bg-[length:100%_1px]">{product.name}</span>
        </h3>
        <p className="mt-2 flex items-baseline justify-center gap-2 text-sm">
          <span className={dark ? "text-ivory/80" : "text-ink/80"}>{inr(product.price)}</span>
          {product.compareAt && <span className={`text-xs line-through ${dark ? "text-ivory/35" : "text-ink/35"}`}>{inr(product.compareAt)}</span>}
        </p>
        {product.stock <= 2 && <p className={`mt-1 text-[0.6rem] uppercase tracking-[0.3em] ${dark ? "text-[#e58a7a]" : "text-kumkum"}`}>Only {product.stock} woven</p>}
      </div>
    </article>
  );
}

export function ProductRail({ products, tone = "dark", title }: { products: Product[]; tone?: "dark" | "light"; title?: string }) {
  return (
    <div className="relative">
      {title && <h3 className={`font-display mb-10 px-6 text-3xl font-light md:px-16 ${tone === "dark" ? "text-ivory" : "text-ink"}`}>{title}</h3>}
      <div className="flex snap-x gap-8 overflow-x-auto px-6 pb-6 pt-8 [scrollbar-width:none] md:gap-14 md:px-16">
        {products.map((p) => (
          <div key={p.slug} className="snap-start">
            <ProductCard product={p} tone={tone} />
          </div>
        ))}
      </div>
    </div>
  );
}
