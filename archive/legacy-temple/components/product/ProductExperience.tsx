"use client";

import { View } from "@react-three/drei";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { inr, productBySlug, productsByWeave, weaveById, PRODUCTS } from "@/lib/catalog";
import { GIFT_WRAP_PRICE, STITCHING_PRICE, useShop } from "@/lib/shop";
import { useT } from "@/lib/i18n";
import { useExperience } from "@/lib/experience";
import { whatsappLink } from "@/lib/site";
import { useCurtain } from "@/components/chrome/Curtain";
import PhotoUnfurl, { type UnfurlControl } from "@/components/three/PhotoUnfurl";
import { ProductRail } from "./ProductCard";
import { LogoMark } from "@/components/brand/Logo";

function Pill({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={on}
      className={`rounded-full border px-4 py-2 text-[0.7rem] tracking-wide transition ${on ? "border-zari bg-zari/20" : "border-current/20 opacity-80 hover:border-zari/60 hover:opacity-100"}`}
    >
      {children}
    </button>
  );
}

function Fold({ title, children, open: initial = false }: { title: string; children: React.ReactNode; open?: boolean }) {
  const [open, setOpen] = useState(initial);
  return (
    <div className="border-t border-current/15">
      <button onClick={() => setOpen((o) => !o)} className="flex w-full items-center justify-between py-5 text-left" aria-expanded={open}>
        <span className="text-[0.66rem] uppercase tracking-[0.35em] opacity-85">{title}</span>
        <span className={`text-zari transition-transform duration-500 ${open ? "rotate-45" : ""}`}>+</span>
      </button>
      <div className={`grid transition-[grid-template-rows] duration-500 ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <div className="overflow-hidden">
          <div className="pb-6 text-sm leading-relaxed opacity-70">{children}</div>
        </div>
      </div>
    </div>
  );
}

export default function ProductExperience({ slug }: { slug: string }) {
  const p = productBySlug(slug)!;
  const w = weaveById(p.weave);
  const t = useT();
  const tier = useExperience((s) => s.tier);
  const release = useCurtain((s) => s.release);
  const { addToBag, toggleWish, toggleCompare } = useShop();
  const wished = useShop((s) => s.wishlist.includes(slug));
  const compared = useShop((s) => s.compare.includes(slug));
  const [blouse, setBlouse] = useState<"with" | "without">("with");
  const [stitching, setStitching] = useState(false);
  const [gift, setGift] = useState(false);
  const [pin, setPin] = useState("");
  const [zoom, setZoom] = useState(false);

  const control = useRef<UnfurlControl>({ unroll: 0, hover: 0, pointer: [0.5, 0.5], spin: 0, zoom: 0, image: 0 });
  const [img, setImg] = useState(0);
  const drag = useRef<{ x: number; s: number } | null>(null);
  const info = useRef<HTMLDivElement>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    // lift the curtain, then unfurl the silk
    const r = requestAnimationFrame(() => release());
    const obj = { v: 0 };
    const tw = gsap.to(obj, { v: 1, duration: tier === 0 ? 0 : 3.2, delay: 0.55, ease: "power2.inOut", onUpdate: () => (control.current.unroll = obj.v) });
    const ctx = gsap.context(() => {
      gsap.from(".pi", { y: 30, opacity: 0, duration: 1, stagger: 0.07, ease: "expo.out", delay: 1.4 });
    }, info);
    return () => {
      cancelAnimationFrame(r);
      tw.kill();
      ctx.revert();
    };
  }, [release, tier]);

  useEffect(() => {
    gsap.to(control.current, { zoom: zoom ? 1 : 0, duration: 1.2, ease: "power3.inOut" });
  }, [zoom]);

  const price = p.price + (stitching ? STITCHING_PRICE : 0) + (gift ? GIFT_WRAP_PRICE : 0);
  const more = productsByWeave(p.weave).filter((x) => x.slug !== slug);
  const also = more.length >= 2 ? more : [...more, ...PRODUCTS.filter((x) => x.weave !== p.weave).slice(0, 3)];

  return (
    <main style={{ background: w.theme.bg }} className="relative">
      <div className="grid lg:grid-cols-[1.15fr_1fr]">
        {/* the stage */}
        <div className="relative h-[78svh] lg:sticky lg:top-0 lg:h-[100svh]">
          <div className="absolute inset-0" style={{ background: `radial-gradient(ellipse at 50% 40%, ${w.theme.bg2}, ${w.theme.bg} 70%)` }} />
          <LogoMark className="absolute left-1/2 top-1/2 h-[70%] w-auto -translate-x-1/2 -translate-y-1/2 opacity-[0.07]" strokeWidth={1} />
          <div
            className="absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing"
            data-cursor
            onPointerDown={(e) => (drag.current = { x: e.clientX, s: control.current.spin })}
            onPointerUp={() => (drag.current = null)}
            onPointerLeave={() => {
              drag.current = null;
              control.current.hover = 0;
            }}
            onPointerMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              control.current.pointer = [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height];
              control.current.hover = 1;
              if (drag.current) control.current.spin = THREE.MathUtils.clamp(drag.current.s + (e.clientX - drag.current.x) * 0.006, -1.1, 1.1);
            }}
          >
            {tier > 0 ? (
              <View className="absolute inset-0">
                <PhotoUnfurl images={p.images} control={control} />
              </View>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.images[img]} alt={p.name} className="absolute inset-x-[18%] inset-y-[8%] h-[84%] w-[64%] rounded-xl object-cover" />
            )}
          </div>
          {p.images.length > 1 && (
            <div className="absolute left-4 top-1/2 z-10 flex -translate-y-1/2 flex-col gap-3 md:left-8">
              {p.images.map((src, i) => (
                <button
                  key={src}
                  onClick={() => {
                    setImg(i);
                    control.current.image = i;
                  }}
                  aria-label={`View image ${i + 1}`}
                  className={`h-20 w-14 overflow-hidden rounded-lg border-2 transition ${img === i ? "border-zari" : "border-transparent opacity-60 hover:opacity-100"}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
          <div className="pointer-events-none absolute inset-x-0 bottom-6 z-10 flex justify-center gap-3">
            <button
              onClick={() => setZoom((z) => !z)}
              className="pointer-events-auto rounded-full border border-zari/40 bg-ink/40 px-5 py-2 text-[0.62rem] uppercase tracking-[0.35em] text-zari-light backdrop-blur hover:border-zari"
            >
              {zoom ? "Full drape" : "See the zari"}
            </button>
            <span className="hidden items-center rounded-full bg-ink/30 px-4 text-[0.6rem] uppercase tracking-[0.3em] text-ivory/60 backdrop-blur md:flex">Drag to turn</span>
          </div>
        </div>

        {/* the story + purchase */}
        <div ref={info} className="relative z-10 px-6 pb-24 pt-10 md:px-14 lg:pt-36" style={{ color: w.theme.text }}>
          <Link href={`/#weave-${w.id}`} className="pi inline-flex items-center gap-3 text-[0.62rem] uppercase tracking-[0.4em]" style={{ color: w.theme.accent }}>
            ← {w.name} <span className="opacity-60">{w.native}</span>
          </Link>
          <h1 className="pi font-display mt-6 text-[clamp(2.6rem,5vw,4.6rem)] font-light leading-[0.98]">{p.name}</h1>
          <p className="pi mt-4 max-w-lg text-base leading-relaxed opacity-75">{p.blurb}</p>
          <div className="pi mt-8 flex items-baseline gap-3">
            <span className="font-display text-4xl" style={{ color: w.theme.accent }}>
              {inr(price)}
            </span>
            {p.compareAt && <span className="text-sm line-through opacity-50">{inr(p.compareAt)}</span>}
            {p.compareAt && (
              <span className="rounded-full bg-kumkum px-2 py-0.5 text-[0.6rem] uppercase tracking-widest text-white">
                {Math.round((1 - p.price / p.compareAt) * 100)}% off
              </span>
            )}
          </div>
          {p.stock <= 2 && <p className="pi mt-2 text-xs text-kumkum">Only {p.stock} left — handwoven pieces are not restocked quickly.</p>}

          <div className="pi mt-10 space-y-6">
            <div>
              <p className="mb-3 text-[0.62rem] uppercase tracking-[0.35em] opacity-70">{t("product.blouse")}</p>
              <div className="flex flex-wrap gap-2">
                <Pill on={blouse === "with"} onClick={() => setBlouse("with")}>{t("product.withBlouse")}</Pill>
                <Pill on={blouse === "without"} onClick={() => { setBlouse("without"); setStitching(false); }}>{t("product.withoutBlouse")}</Pill>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Pill on={stitching} onClick={() => { setStitching((s) => !s); setBlouse("with"); }}>
                {t("product.stitching")} +{inr(STITCHING_PRICE)}
              </Pill>
              <Pill on={gift} onClick={() => setGift((g) => !g)}>
                {t("product.gift")} +{inr(GIFT_WRAP_PRICE)}
              </Pill>
            </div>
            {stitching && <p className="text-xs opacity-60">We will ask for your measurements after checkout — saved to your account for next time.</p>}
          </div>

          <div className="pi mt-10 flex flex-wrap gap-3">
            <button
              onClick={() => addToBag({ slug, blouse, stitching, giftWrap: gift })}
              className="flex-1 rounded-full bg-zari px-8 py-4 text-[0.7rem] font-semibold uppercase tracking-[0.4em] text-ink transition hover:bg-zari-light"
            >
              {t("product.add")}
            </button>
            <button
              onClick={() => toggleWish(slug)}
              aria-pressed={wished}
              className={`rounded-full border px-5 text-[0.65rem] uppercase tracking-[0.25em] transition ${wished ? "border-kumkum bg-kumkum text-white" : "border-current/30 hover:border-zari"}`}
              style={{ borderColor: wished ? undefined : `${w.theme.text}40` }}
            >
              ♥
            </button>
            <button
              onClick={() => toggleCompare(slug)}
              aria-pressed={compared}
              className={`rounded-full border px-5 text-[0.65rem] uppercase tracking-[0.25em] transition ${compared ? "border-zari bg-zari text-ink" : "hover:border-zari"}`}
              style={{ borderColor: compared ? undefined : `${w.theme.text}40` }}
              title={t("product.compare")}
            >
              ⇄
            </button>
          </div>
          <a
            href={whatsappLink(`Namaste! I'd like to know more about "${p.name}" (${inr(p.price)}).`)}
            target="_blank"
            rel="noopener noreferrer"
            className="pi mt-4 flex items-center justify-center gap-2 rounded-full border py-3 text-[0.65rem] uppercase tracking-[0.35em] transition hover:border-zari"
            style={{ borderColor: `${w.theme.text}30` }}
          >
            {t("product.whatsapp")}
          </a>

          <ul className="pi mt-8 grid grid-cols-3 gap-2 text-center text-[0.62rem] uppercase tracking-[0.2em] opacity-75">
            <li className="rounded-2xl border p-3" style={{ borderColor: `${w.theme.text}20` }}>{t("product.freeShip")}</li>
            <li className="rounded-2xl border p-3" style={{ borderColor: `${w.theme.text}20` }}>{t("product.cod")}</li>
            <li className="rounded-2xl border p-3" style={{ borderColor: `${w.theme.text}20` }}>Handwoven · {w.region}</li>
          </ul>

          <form
            className="pi mt-8 flex items-center gap-3"
            onSubmit={(e) => e.preventDefault()}
          >
            <input
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
              inputMode="numeric"
              placeholder="Pincode"
              aria-label="Delivery pincode"
              className="w-36 rounded-full border bg-transparent px-5 py-2.5 text-sm outline-none placeholder:opacity-40 focus:border-zari"
              style={{ borderColor: `${w.theme.text}30` }}
            />
            <span className="text-xs opacity-70">{pin.length === 6 ? "Delivers in 4–7 days · Cash on delivery available" : "Check delivery time"}</span>
          </form>

          <div className="pi mt-10">
            <Fold title={t("product.story")} open>
              {w.story.map((s, i) => (
                <p key={i} className={i ? "mt-3" : ""}>{s}</p>
              ))}
            </Fold>
            <Fold title="Fabric & length">
              <p>{p.fabric}</p>
              <p className="mt-2">{p.length}</p>
              <p className="mt-2">Colour: {p.colour}</p>
            </Fold>
            <Fold title={t("product.care")}>{w.care}</Fold>
          </div>
        </div>
      </div>

      <section className="relative py-20">
        <ProductRail products={also} title={`More from ${w.name}`} tone={w.id === "everyday" ? "light" : "dark"} />
      </section>
    </main>
  );
}
