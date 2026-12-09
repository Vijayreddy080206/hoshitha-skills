"use client";

import { useEffect, useRef, useState } from "react";
import { WEAVES } from "@/lib/catalog";
import { getLenis } from "@/components/providers/Providers";

/**
 * The golden thread: a single zari thread down the left edge of the page.
 * It fills as you scroll and carries a bead for each weave — click one to travel there.
 */
export default function GoldenThread() {
  const fill = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(-1);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      const p = max > 0 ? scrollY / max : 0;
      if (fill.current) fill.current.style.transform = `scaleY(${p})`;
      setVisible(scrollY > innerHeight * 0.6);
      let a = -1;
      WEAVES.forEach((w, i) => {
        const el = document.getElementById(`weave-${w.id}`);
        if (el && el.getBoundingClientRect().top < innerHeight * 0.5) a = i;
      });
      setActive(a);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      aria-label="Weaves"
      className={`fixed left-5 top-1/2 z-[60] hidden h-[56vh] -translate-y-1/2 transition-opacity duration-700 2xl:block ${visible ? "opacity-100" : "pointer-events-none opacity-0"}`}
    >
      <div className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-ivory/15" />
      <div ref={fill} className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 origin-top bg-gradient-to-b from-zari-light to-zari-deep" style={{ transform: "scaleY(0)" }} />
      <ul className="relative flex h-full flex-col justify-between py-2">
        {WEAVES.map((w, i) => (
          <li key={w.id} className="group relative flex items-center">
            <button
              onClick={() => getLenis()?.scrollTo(`#weave-${w.id}`, { duration: 2 })}
              aria-label={w.name}
              className={`relative z-10 h-3 w-3 rotate-45 border transition-all duration-500 ${i <= active ? "border-zari bg-zari" : "border-ivory/40 bg-ink"} ${i === active ? "scale-125" : ""}`}
            />
            <span
              className={`pointer-events-none absolute left-6 whitespace-nowrap text-[0.6rem] uppercase tracking-[0.35em] transition-all duration-500 ${i === active ? "translate-x-0 text-zari-light opacity-100" : "-translate-x-2 text-ivory/50 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"}`}
              style={{ mixBlendMode: "difference" }}
            >
              {w.native} · {w.name}
            </span>
          </li>
        ))}
      </ul>
    </nav>
  );
}
