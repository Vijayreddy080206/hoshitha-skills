"use client";

import { useEffect, useRef } from "react";
import { create } from "zustand";
import gsap from "gsap";
import { useRouter } from "next/navigation";
import { LogoMark } from "@/components/brand/Logo";

type CurtainState = {
  phase: "idle" | "closing" | "closed" | "opening";
  color: string;
  href: string | null;
  go: (href: string, color?: string) => void;
  release: () => void;
  _set: (p: Partial<CurtainState>) => void;
};

export const useCurtain = create<CurtainState>((set, get) => ({
  phase: "idle",
  color: "#3a0a12",
  href: null,
  go: (href, color) => {
    if (get().phase !== "idle") return;
    set({ phase: "closing", href, color: color ?? "#3a0a12" });
  },
  release: () => {
    if (get().phase === "closed") set({ phase: "opening" });
  },
  _set: (p) => set(p),
}));

/** A silk curtain with a temple border that drops between pages and lifts on arrival. */
export default function Curtain() {
  const el = useRef<HTMLDivElement>(null);
  const { phase, color, href, _set } = useCurtain();
  const router = useRouter();

  useEffect(() => {
    const c = el.current;
    if (!c) return;
    if (phase === "closing") {
      gsap.set(c, { visibility: "visible", yPercent: -100 });
      gsap.fromTo(c.querySelector(".curtain-mark"), { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.6, delay: 0.35 });
      gsap.to(c, {
        yPercent: 0,
        duration: 0.85,
        ease: "expo.inOut",
        onComplete: () => {
          _set({ phase: "closed" });
          if (href) router.push(href);
          // safety: never leave the curtain down
          setTimeout(() => useCurtain.getState().release(), 2500);
        },
      });
    }
    if (phase === "opening") {
      gsap.to(c, {
        yPercent: -100,
        duration: 1.1,
        ease: "expo.inOut",
        delay: 0.15,
        onComplete: () => {
          gsap.set(c, { visibility: "hidden" });
          _set({ phase: "idle", href: null });
        },
      });
    }
  }, [phase, href, router, _set]);

  return (
    <div ref={el} className="invisible fixed inset-0 z-[90] flex items-center justify-center" style={{ background: color }} aria-hidden>
      <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,rgba(255,255,255,0.03)_0_2px,transparent_2px_7px)]" />
      <div className="curtain-mark relative">
        <LogoMark className="h-28 w-auto animate-pulse" />
      </div>
      <div className="temple-border absolute inset-x-0 bottom-0 rotate-180" />
    </div>
  );
}
