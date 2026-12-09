"use client";

import Link from "next/link";
import { gopuram } from "@/lib/motifs";
import Logo from "@/components/brand/Logo";
import { WEAVES } from "@/lib/catalog";
import { useT } from "@/lib/i18n";
import { SITE, whatsappLink } from "@/lib/site";

const SKYLINE = [
  ...gopuram({ cx: 600, base: 300, width: 170, height: 270, tiers: 6, detail: 0.6 }),
  ...gopuram({ cx: 330, base: 300, width: 90, height: 140, tiers: 3, detail: 0.4 }),
  ...gopuram({ cx: 870, base: 300, width: 90, height: 140, tiers: 3, detail: 0.4 }),
  ...gopuram({ cx: 150, base: 300, width: 60, height: 90, tiers: 2, detail: 0.3 }),
  ...gopuram({ cx: 1050, base: 300, width: 60, height: 90, tiers: 2, detail: 0.3 }),
];

/** Dusk at the temple: the skyline in zari line-art, lamps along the wall, the brand seal. */
export default function Footer() {
  const t = useT();
  return (
    <footer className="relative overflow-hidden bg-[linear-gradient(180deg,#140a05_0%,#2b1208_45%,#4a1c0b_100%)] pt-24">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-zari/40 to-transparent" />
      <div className="relative z-10 grid gap-14 px-6 md:grid-cols-[1.3fr_1fr_1fr_1.2fr] md:px-16">
        <div>
          <Logo variant="horizontal" />
          <p className="font-display mt-6 max-w-xs text-xl italic text-ivory/70">{t("footer.tagline")}</p>
          <a
            href={whatsappLink("Namaste Hoshitha Boutique!")}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-2 text-[0.65rem] uppercase tracking-[0.35em] text-zari hover:text-zari-light"
          >
            WhatsApp us →
          </a>
        </div>
        <div>
          <p className="text-[0.6rem] uppercase tracking-[0.45em] text-zari">{t("nav.weaves")}</p>
          <ul className="mt-5 space-y-3 text-sm text-ivory/70">
            {WEAVES.map((w) => (
              <li key={w.id}>
                <Link href={`/#weave-${w.id}`} className="hover:text-zari-light">
                  {w.name} <span className="ml-1 text-ivory/35">{w.native}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-[0.6rem] uppercase tracking-[0.45em] text-zari">Care</p>
          <ul className="mt-5 space-y-3 text-sm text-ivory/70">
            <li><Link href="/wishlist" className="hover:text-zari-light">{t("nav.wishlist")}</Link></li>
            <li><Link href="/compare" className="hover:text-zari-light">{t("nav.compare")}</Link></li>
            <li>Shipping — free above ₹4,000</li>
            <li>Cash on delivery</li>
            <li><a href={`mailto:${SITE.email}`} className="hover:text-zari-light">{SITE.email}</a></li>
          </ul>
        </div>
        <form className="max-w-sm" onSubmit={(e) => e.preventDefault()}>
          <p className="text-[0.6rem] uppercase tracking-[0.45em] text-zari">{t("footer.newsletter")}</p>
          <p className="mt-4 text-sm text-ivory/60">New weaves, festival edits and stories from the looms. No spam.</p>
          <div className="mt-5 flex overflow-hidden rounded-full border border-zari/30 focus-within:border-zari">
            <input type="email" required placeholder="you@example.com" aria-label="Email" className="min-w-0 flex-1 bg-transparent px-5 py-3 text-sm outline-none placeholder:text-ivory/30" />
            <button className="bg-zari px-5 text-[0.62rem] font-semibold uppercase tracking-[0.3em] text-ink hover:bg-zari-light">{t("footer.subscribe")}</button>
          </div>
        </form>
      </div>

      <div className="relative mt-20">
        <svg viewBox="0 0 1200 320" className="w-full" fill="none" aria-hidden>
          <defs>
            <linearGradient id="dusk-zari" x1="0" x2="1">
              <stop offset="0" stopColor="#9c6f24" stopOpacity="0.3" />
              <stop offset="0.5" stopColor="#f3d89a" />
              <stop offset="1" stopColor="#9c6f24" stopOpacity="0.3" />
            </linearGradient>
            <radialGradient id="lamp">
              <stop offset="0" stopColor="#ffd27a" />
              <stop offset="1" stopColor="#ffd27a" stopOpacity="0" />
            </radialGradient>
          </defs>
          <g stroke="url(#dusk-zari)" strokeWidth="1.4" strokeLinecap="round">
            {SKYLINE.map((d, i) => (
              <path key={i} d={d} />
            ))}
            <path d="M0 300 H1200" />
          </g>
          {Array.from({ length: 13 }, (_, i) => (
            <g key={i} className="animate-pulse" style={{ animationDelay: `${i * 0.3}s`, animationDuration: "3s" }}>
              <circle cx={60 + i * 90} cy={300} r={18} fill="url(#lamp)" />
              <circle cx={60 + i * 90} cy={300} r={2.5} fill="#fff1c4" />
            </g>
          ))}
        </svg>
        <div className="flex flex-col items-center justify-between gap-3 border-t border-zari/15 px-6 py-6 text-[0.62rem] uppercase tracking-[0.35em] text-ivory/40 md:flex-row md:px-16">
          <span>© Hoshitha Boutique</span>
          <span>Handwoven in South India · Delivered across India</span>
        </div>
      </div>
    </footer>
  );
}
