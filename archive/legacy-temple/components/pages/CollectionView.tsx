"use client";

import { useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { PRODUCTS, WEAVES, weaveById, inr, type Occasion, type WeaveId } from "@/lib/catalog";
import { COLOURS, colourById } from "@/lib/colours";
import { OCCASIONS } from "@/components/home/FestivalFinder";
import ProductCard from "@/components/product/ProductCard";

const PRICES = [
  { id: "under-5k", label: "Under ₹5,000", test: (n: number) => n < 5000 },
  { id: "5k-20k", label: "₹5,000 – ₹20,000", test: (n: number) => n >= 5000 && n <= 20000 },
  { id: "20k-plus", label: "₹20,000 and above", test: (n: number) => n > 20000 },
] as const;

const SORTS = [
  { id: "featured", label: "Our order" },
  { id: "price-asc", label: "Price, low to high" },
  { id: "price-desc", label: "Price, high to low" },
] as const;

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={on}
      className={`whitespace-nowrap border-b py-2 text-[0.66rem] uppercase tracking-[0.28em] transition-colors duration-500 ${on ? "border-maroon text-ink" : "border-transparent text-ink/45 hover:text-ink/80"}`}
    >
      {children}
    </button>
  );
}

/** The whole collection on ivory, filtered by weave, occasion, colour and price. Filters live in the URL so a view can be shared. */
export default function CollectionView() {
  const params = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const weave = params.get("weave") as WeaveId | null;
  const occasion = params.get("occasion") as Occasion | null;
  const colour = params.get("colour");
  const price = params.get("price");
  const sort = params.get("sort") ?? "featured";

  const set = (key: string, value: string | null) => {
    const next = new URLSearchParams(params.toString());
    if (value === null || next.get(key) === value) next.delete(key);
    else next.set(key, value);
    const qs = next.toString();
    router.replace(qs ? `${path}?${qs}` : path, { scroll: false });
  };

  const items = useMemo(() => {
    const c = colour ? colourById(colour) : null;
    const pr = PRICES.find((p) => p.id === price);
    const list = PRODUCTS.filter(
      (p) =>
        (!weave || p.weave === weave) &&
        (!occasion || p.occasions.includes(occasion)) &&
        (!c || (c.slugs as readonly string[]).includes(p.slug)) &&
        (!pr || pr.test(p.price)),
    );
    if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
    return list;
  }, [weave, occasion, colour, price, sort]);

  const w = weave ? weaveById(weave) : null;
  const any = weave || occasion || colour || price;

  return (
    <main className="min-h-screen bg-ivory pb-32 text-ink" data-tone="light">
      {/* the heading changes with the weave chosen: its name, its script, its story */}
      <header className="relative overflow-hidden px-6 pb-14 pt-36 md:px-16 md:pt-44">
        <div className="pointer-events-none absolute inset-0 opacity-50 [background-image:radial-gradient(#d8c39a_1px,transparent_1.2px)] [background-size:28px_28px] [mask-image:linear-gradient(180deg,black,transparent_80%)]" />
        <div key={weave ?? "all"} className="relative grid animate-[fadeUp_0.9s_var(--ease-silk)_both] items-end gap-10 md:grid-cols-[1.4fr_1fr]">
          <div>
            <p className="text-[0.62rem] uppercase tracking-[0.45em] text-maroon/70">{w ? `${w.region} · ${w.title}` : "The Collection"}</p>
            {w && <p className="mt-6 text-3xl text-maroon/80">{w.native}</p>}
            <h1 className="font-display mt-2 text-[clamp(3rem,8vw,7.5rem)] font-light leading-[0.95]">{w ? w.name : "Every silk we hold"}</h1>
          </div>
          <p className="max-w-md leading-relaxed text-ink/60 md:justify-self-end">
            {w ? w.story[0] : "Handwoven in four towns of the South — Kanchipuram, Dharmavaram, Mysore and the cotton looms. Each one is a single piece; when it is gone, it is gone."}
          </p>
        </div>
      </header>

      {/* filters */}
      <div className="sticky top-0 z-30 border-y border-ink/10 bg-ivory/85 px-6 backdrop-blur-xl md:px-16">
        <div className="flex items-center gap-8 overflow-x-auto py-2 [scrollbar-width:none]">
          <Chip on={!weave} onClick={() => set("weave", null)}>
            All weaves
          </Chip>
          {WEAVES.map((x) => (
            <Chip key={x.id} on={weave === x.id} onClick={() => set("weave", x.id)}>
              {x.name}
            </Chip>
          ))}
          <span className="h-5 w-px shrink-0 bg-ink/15" />
          {OCCASIONS.map((o) => (
            <Chip key={o.id} on={occasion === o.id} onClick={() => set("occasion", o.id)}>
              {o.label}
            </Chip>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-ink/5 py-3">
          <div className="flex items-center gap-2" role="group" aria-label="Colour">
            {COLOURS.map((c) => (
              <button
                key={c.id}
                onClick={() => set("colour", c.id)}
                aria-pressed={colour === c.id}
                title={c.name}
                aria-label={c.name}
                className={`h-6 w-6 rounded-full ring-offset-2 ring-offset-ivory transition ${colour === c.id ? "ring-1 ring-ink" : "ring-1 ring-ink/10 hover:ring-ink/40"}`}
                style={{ background: `radial-gradient(circle at 35% 30%, #ffffff66, transparent 45%), ${c.hex}` }}
              />
            ))}
          </div>
          <div className="flex flex-wrap gap-6">
            {PRICES.map((p) => (
              <Chip key={p.id} on={price === p.id} onClick={() => set("price", p.id)}>
                {p.label}
              </Chip>
            ))}
          </div>
          <label className="ml-auto flex items-center gap-3 text-[0.62rem] uppercase tracking-[0.28em] text-ink/50">
            Sort
            <select value={sort} onChange={(e) => set("sort", e.target.value === "featured" ? null : e.target.value)} className="cursor-pointer bg-transparent text-ink outline-none">
              {SORTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="flex items-baseline justify-between px-6 pt-10 md:px-16">
        <p className="text-[0.62rem] uppercase tracking-[0.35em] text-ink/50">
          {items.length} {items.length === 1 ? "silk" : "silks"}
          {items.length > 0 && ` · ${inr(Math.min(...items.map((p) => p.price)))} – ${inr(Math.max(...items.map((p) => p.price)))}`}
        </p>
        {any && (
          <button onClick={() => router.replace(path, { scroll: false })} className="text-[0.62rem] uppercase tracking-[0.35em] text-maroon hover:underline">
            Clear all
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="px-6 py-24 text-center md:px-16">
          <p className="font-display text-3xl italic text-ink/60">Nothing on the loom for that just now.</p>
          <button onClick={() => router.replace(path, { scroll: false })} className="mt-6 text-[0.65rem] uppercase tracking-[0.4em] text-maroon hover:underline">
            See every silk
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-6 gap-y-20 px-6 pt-16 md:grid-cols-3 md:gap-x-12 md:px-16 xl:grid-cols-4">
          {items.map((p, i) => (
            <div key={p.slug} className={`animate-[fadeUp_0.9s_var(--ease-silk)_both] ${i % 2 ? "md:mt-16" : ""}`} style={{ animationDelay: `${(i % 8) * 0.06}s` }}>
              <ProductCard product={p} tone="light" className="w-full" />
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

/** What the page shows before the filters are read on the client. */
export function CollectionFallback() {
  return (
    <main className="min-h-screen bg-ivory px-6 pt-44 text-ink md:px-16" data-tone="light">
      <p className="text-[0.62rem] uppercase tracking-[0.45em] text-maroon/70">The Collection</p>
      <h1 className="font-display mt-2 text-[clamp(3rem,8vw,7.5rem)] font-light leading-[0.95]">Every silk we hold</h1>
    </main>
  );
}
