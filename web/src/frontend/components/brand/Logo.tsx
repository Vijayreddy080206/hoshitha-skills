"use client";

import { assetFile } from "@/shared/assets";
import { Placeholder } from "@/frontend/components/media/Media";

/**
 * The brand marks. The generated artwork (L1 master logo, its wordmark, L2 crest) is used
 * as a mask, so it can be drawn in any colour — ink on ivory, plain gold, or `foil`: a slow
 * light travelling across burnished gold, for the moments that should feel like jewellery.
 * Until the artwork exists: the crest shows its labelled slot, the wordmark is set in type.
 */

type MaskProps = { src: string; ratio: number; className: string; label: string; foil?: boolean };

function Masked({ src, ratio, className, label, foil }: MaskProps) {
  return (
    <span
      role="img"
      aria-label={label}
      className={`inline-block ${foil ? "hb-foil-fill" : "bg-current"} ${className}`}
      style={{
        aspectRatio: String(ratio),
        WebkitMaskImage: `url(${src})`,
        maskImage: `url(${src})`,
        WebkitMaskSize: "contain",
        maskSize: "contain",
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskPosition: "center",
        maskPosition: "center",
      }}
    />
  );
}

/** The crowned H between two peacocks. Size it by height (h-…); the width follows the artwork. */
export function Crest({ className = "h-24", tone = "dark", foil }: { className?: string; tone?: "dark" | "light"; foil?: boolean }) {
  const f = assetFile("L2");
  if (f?.w && f.h) return <Masked src={f.src} ratio={f.w / f.h} className={className} label="Hoshitha crest" foil={foil} />;
  return <Placeholder id="L2" round tone={tone} className={`aspect-square ${className}`} />;
}

/** Typeset wordmark — used until L1 exists, and wherever the name should read as live text. */
export function TypeWordmark({ className = "", size = "md" }: { className?: string; size?: "sm" | "md" | "lg" }) {
  const big = size === "lg";
  const small = size === "sm";
  return (
    <span className={`inline-flex flex-col items-center leading-none ${className}`} aria-label="Hoshitha Boutique">
      <span className={`font-royal tracking-[0.34em] ${big ? "text-[clamp(2rem,5vw,4rem)]" : small ? "text-[0.95rem]" : "text-[1.15rem] md:text-[1.3rem]"}`} style={{ marginRight: "-0.34em" }}>
        HOSHITHA
      </span>
      <span className={`mt-[0.45em] flex items-center gap-2 tracking-[0.6em] opacity-80 ${big ? "text-[0.8rem]" : "text-[0.6rem] md:text-[0.6rem]"}`} style={{ marginRight: "-0.6em" }}>
        <span className="h-px w-3 bg-current opacity-70" />
        BOUTIQUE
        <span className="h-px w-3 bg-current opacity-70" />
      </span>
    </span>
  );
}

const WORD_H = { sm: "h-6", md: "h-[1.65rem] md:h-[2rem]", lg: "h-[clamp(2.6rem,5.4vw,4.6rem)]" } as const;

/** HOSHITHA · BOUTIQUE as drawn in the logo (cut from L1), or set in type until it exists. */
export function Wordmark({ className = "", size = "md", foil }: { className?: string; size?: "sm" | "md" | "lg"; foil?: boolean }) {
  const w = assetFile("L1")?.wordmark;
  if (w) return <Masked src={w.src} ratio={w.w / w.h} label="Hoshitha Boutique" className={`${WORD_H[size]} ${className}`} foil={foil} />;
  return <TypeWordmark className={className} size={size} />;
}

/** The whole logo — crest above the wordmark (L1). */
export function Lockup({ className = "h-40", foil }: { className?: string; foil?: boolean }) {
  const f = assetFile("L1");
  if (f?.w && f.h) return <Masked src={f.src} ratio={f.w / f.h} label="Hoshitha Boutique" className={className} foil={foil} />;
  return (
    <span className={`inline-flex flex-col items-center gap-4 ${className}`}>
      <Crest className="h-2/3" />
      <TypeWordmark />
    </span>
  );
}
