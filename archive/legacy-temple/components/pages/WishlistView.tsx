"use client";

import { PRODUCTS } from "@/lib/catalog";
import { useShop } from "@/lib/shop";
import ProductCard from "@/components/product/ProductCard";
import Link from "next/link";

export default function WishlistView() {
  const wish = useShop((s) => s.wishlist);
  const items = PRODUCTS.filter((p) => wish.includes(p.slug));
  return (
    <main className="min-h-screen bg-[#140a05] px-6 pb-28 pt-36 md:px-16">
      <p className="text-[0.62rem] uppercase tracking-[0.45em] text-zari">Wishlist</p>
      <h1 className="font-display mt-4 text-5xl font-light md:text-7xl">Silks you are dreaming of.</h1>
      {items.length === 0 ? (
        <p className="font-display mt-12 text-2xl italic text-ivory/60">
          Nothing saved yet. <Link href="/#weaves" className="text-zari underline-offset-4 hover:underline">Wander the weaves →</Link>
        </p>
      ) : (
        <div className="mt-14 flex flex-wrap gap-10">
          {items.map((p) => <ProductCard key={p.slug} product={p} />)}
        </div>
      )}
    </main>
  );
}
