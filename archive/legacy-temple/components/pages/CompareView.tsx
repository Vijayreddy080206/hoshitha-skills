"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { inr, PRODUCTS, weaveById } from "@/lib/catalog";
import { useShop } from "@/lib/shop";
import { whatsappLink } from "@/lib/site";

/**
 * Compare up to four sarees side by side and share the comparison.
 * Phase 2 turns the shared link into a live family vote board (votes stored on the server).
 */
export default function CompareView() {
  const compare = useShop((s) => s.compare);
  const toggle = useShop((s) => s.toggleCompare);
  const [shared, setShared] = useState<string[] | null>(null);
  useEffect(() => {
    const s = new URLSearchParams(location.search).get("s");
    if (s) setShared(s.split(",").filter((x) => PRODUCTS.some((p) => p.slug === x)));
  }, []);
  const slugs = shared ?? compare;
  const items = PRODUCTS.filter((p) => slugs.includes(p.slug));
  const shareUrl = typeof window !== "undefined" ? `${location.origin}/compare?s=${items.map((p) => p.slug).join(",")}` : "";

  const rows: [string, (p: (typeof items)[number]) => React.ReactNode][] = [
    ["Weave", (p) => weaveById(p.weave).name],
    ["Price", (p) => <span className="text-zari-light">{inr(p.price)}</span>],
    ["Colour", (p) => p.colour],
    ["Fabric", (p) => p.fabric],
    ["Length", (p) => p.length],
    ["Occasions", (p) => p.occasions.join(", ")],
  ];

  return (
    <main className="min-h-screen bg-[#140a05] px-6 pb-28 pt-36 md:px-16">
      <p className="text-[0.62rem] uppercase tracking-[0.45em] text-zari">{shared ? "Shared with you" : "Compare"}</p>
      <h1 className="font-display mt-4 text-5xl font-light md:text-7xl">Which one should it be?</h1>
      {items.length === 0 ? (
        <p className="font-display mt-12 text-2xl italic text-ivory/60">
          Tap ⇄ on any saree to compare. <Link href="/#weaves" className="text-zari hover:underline">Browse the weaves →</Link>
        </p>
      ) : (
        <>
          <div className="mt-14 overflow-x-auto" data-lenis-prevent>
            <table className="w-full min-w-[640px] border-separate border-spacing-x-4 text-left text-sm">
              <thead>
                <tr>
                  <th />
                  {items.map((p) => (
                    <th key={p.slug} className="pb-6 align-bottom">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.images[0]} alt="" className="mb-4 h-40 w-28 rounded-xl object-cover" />
                      <Link href={`/saree/${p.slug}`} className="font-display text-2xl font-normal hover:text-zari-light">{p.name}</Link>
                      {!shared && (
                        <button onClick={() => toggle(p.slug)} className="mt-2 block text-[0.6rem] uppercase tracking-[0.3em] text-ivory/40 hover:text-kumkum">Remove</button>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(([label, cell]) => (
                  <tr key={label}>
                    <td className="border-t border-ivory/10 py-4 text-[0.6rem] uppercase tracking-[0.35em] text-zari">{label}</td>
                    {items.map((p) => <td key={p.slug} className="border-t border-ivory/10 py-4 text-ivory/80">{cell(p)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-12 flex flex-wrap items-center gap-4 rounded-3xl border border-zari/25 p-6">
            <div className="flex-1">
              <p className="font-display text-2xl">Ask your family to vote</p>
              <p className="mt-1 text-sm text-ivory/60">Share this comparison on WhatsApp. Live voting with names and results arrives in phase 2.</p>
            </div>
            <a
              href={whatsappLink(`Help me choose my saree! Which one do you like? ${shareUrl}`).replace(/^https:\/\/wa\.me\/\d+/, "https://wa.me/")}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-zari px-6 py-3 text-[0.65rem] font-semibold uppercase tracking-[0.35em] text-ink hover:bg-zari-light"
            >
              Share on WhatsApp
            </a>
          </div>
        </>
      )}
    </main>
  );
}
