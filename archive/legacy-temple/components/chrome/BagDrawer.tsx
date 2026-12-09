"use client";

import Link from "next/link";
import { useEffect } from "react";
import { GIFT_WRAP_PRICE, SHIPPING, STITCHING_PRICE, useShop } from "@/lib/shop";
import { inr, productBySlug, weaveById } from "@/lib/catalog";
import { useT } from "@/lib/i18n";
import { getLenis } from "@/components/providers/Providers";

export function linePrice(slug: string, stitching: boolean, giftWrap: boolean) {
  const p = productBySlug(slug);
  if (!p) return 0;
  return p.price + (stitching ? STITCHING_PRICE : 0) + (giftWrap ? GIFT_WRAP_PRICE : 0);
}

export default function BagDrawer() {
  const t = useT();
  const { bag, bagOpen, setBagOpen, removeFromBag, setQty } = useShop();
  useEffect(() => {
    const l = getLenis();
    if (bagOpen) l?.stop();
    else l?.start();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setBagOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [bagOpen, setBagOpen]);

  const subtotal = bag.reduce((s, b) => s + linePrice(b.slug, b.stitching, b.giftWrap) * b.qty, 0);
  const shipping = subtotal === 0 || subtotal >= SHIPPING.freeAbove ? 0 : SHIPPING.flat;
  const toFree = Math.max(0, SHIPPING.freeAbove - subtotal);

  return (
    <div className={`fixed inset-0 z-[80] ${bagOpen ? "" : "pointer-events-none"}`} aria-hidden={!bagOpen}>
      <div onClick={() => setBagOpen(false)} className={`absolute inset-0 bg-ink/60 backdrop-blur-sm transition-opacity duration-500 ${bagOpen ? "opacity-100" : "opacity-0"}`} />
      <aside
        role="dialog"
        aria-label={t("nav.cart")}
        className={`absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-zari/20 bg-[#1a0f09] transition-transform duration-700 ease-[var(--ease-silk)] ${bagOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="temple-border opacity-60" />
        <div className="flex items-center justify-between px-6 py-5">
          <h2 className="font-display text-3xl font-light">{t("nav.cart")}</h2>
          <button onClick={() => setBagOpen(false)} className="text-[0.65rem] uppercase tracking-[0.35em] text-ivory/60 hover:text-zari-light">
            {t("nav.close")}
          </button>
        </div>
        {subtotal > 0 && (
          <div className="mx-6 mb-4 rounded-xl border border-zari/20 px-4 py-3 text-xs text-ivory/75">
            {toFree > 0 ? (
              <>Add <span className="text-zari-light">{inr(toFree)}</span> more for free shipping.</>
            ) : (
              <span className="text-zari-light">You have unlocked free shipping.</span>
            )}
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-ivory/10">
              <div className="h-full bg-gradient-to-r from-zari-deep to-zari-light transition-all duration-700" style={{ width: `${Math.min(100, (subtotal / SHIPPING.freeAbove) * 100)}%` }} />
            </div>
          </div>
        )}
        <div className="flex-1 space-y-4 overflow-y-auto px-6" data-lenis-prevent>
          {bag.length === 0 && <p className="font-display py-16 text-center text-xl italic text-ivory/50">Your bag is waiting for its first silk.</p>}
          {bag.map((b) => {
            const p = productBySlug(b.slug);
            if (!p) return null;
            return (
              <div key={b.slug} className="flex gap-4 rounded-2xl border border-ivory/10 p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.images[0]} alt="" className="h-24 w-16 shrink-0 rounded-lg object-cover" />
                <div className="flex flex-1 flex-col">
                  <Link href={`/saree/${p.slug}`} onClick={() => setBagOpen(false)} className="font-display text-lg leading-tight hover:text-zari-light">
                    {p.name}
                  </Link>
                  <span className="text-[0.65rem] uppercase tracking-[0.25em] text-ivory/50">{weaveById(p.weave).name}</span>
                  <span className="mt-1 text-[0.7rem] text-ivory/60">
                    {b.blouse === "with" ? t("product.withBlouse") : t("product.withoutBlouse")}
                    {b.stitching && ` · ${t("product.stitching")}`}
                    {b.giftWrap && ` · ${t("product.gift")}`}
                  </span>
                  <div className="mt-auto flex items-center justify-between pt-2">
                    <div className="flex items-center gap-3 text-sm">
                      <button onClick={() => setQty(b.slug, b.qty - 1)} className="h-6 w-6 rounded-full border border-ivory/20" aria-label="Decrease">−</button>
                      {b.qty}
                      <button onClick={() => setQty(b.slug, b.qty + 1)} className="h-6 w-6 rounded-full border border-ivory/20" aria-label="Increase">+</button>
                    </div>
                    <span className="text-sm text-zari-light">{inr(linePrice(b.slug, b.stitching, b.giftWrap) * b.qty)}</span>
                  </div>
                </div>
                <button onClick={() => removeFromBag(b.slug)} className="self-start text-ivory/40 hover:text-kumkum" aria-label="Remove">
                  ×
                </button>
              </div>
            );
          })}
        </div>
        <div className="space-y-2 border-t border-zari/15 px-6 py-5 text-sm">
          <div className="flex justify-between text-ivory/70"><span>Subtotal</span><span>{inr(subtotal)}</span></div>
          <div className="flex justify-between text-ivory/70"><span>Shipping</span><span>{shipping === 0 ? (subtotal ? "Free" : "—") : inr(shipping)}</span></div>
          <div className="flex justify-between pt-2 font-display text-2xl"><span>Total</span><span className="text-zari-light">{inr(subtotal + shipping)}</span></div>
          <p className="text-[0.7rem] text-ivory/50">{t("product.cod")} · UPI · Cards</p>
          <button disabled={!bag.length} className="mt-3 w-full rounded-full bg-zari py-4 text-[0.7rem] font-semibold uppercase tracking-[0.4em] text-ink transition hover:bg-zari-light disabled:opacity-40">
            Checkout
          </button>
          <p className="text-center text-[0.6rem] uppercase tracking-[0.3em] text-ivory/35">Secure checkout arrives in phase 2</p>
        </div>
      </aside>
    </div>
  );
}
