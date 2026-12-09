"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * A kolam: rice-flour loops drawn around a grid of dots at the threshold every
 * morning. As a section divider it is drawn live with your scroll — dots first,
 * then one continuous line weaving around them.
 */
function kolamPath(n: number, s: number) {
  // a classic "sikku" style loop: one continuous line weaving around an n×n dot grid, drawn as lobes
  const parts: string[] = [];
  const c = (n - 1) * s * 0.5;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const x = i * s - c;
      const y = j * s - c;
      const r = s * 0.5;
      // a petal around each dot, alternating orientation like a woven kolam
      if ((i + j) % 2 === 0) parts.push(`M${x - r} ${y} Q${x} ${y - r * 1.6} ${x + r} ${y} Q${x} ${y + r * 1.6} ${x - r} ${y}`);
      else parts.push(`M${x} ${y - r} Q${x + r * 1.6} ${y} ${x} ${y + r} Q${x - r * 1.6} ${y} ${x} ${y - r}`);
    }
  }
  // outer ring of loops
  const R = c + s * 0.9;
  let ring = "";
  const k = 4 * n;
  for (let i = 0; i <= k; i++) {
    const a = (i / k) * Math.PI * 2;
    const rr = R + Math.sin(a * n) * s * 0.35;
    ring += `${i ? "L" : "M"}${(Math.cos(a) * rr).toFixed(1)} ${(Math.sin(a) * rr).toFixed(1)} `;
  }
  parts.push(ring + "Z");
  return parts;
}

export default function KolamDivider({ color = "#d8ad5a", bg = "transparent", size = 5 }: { color?: string; bg?: string; size?: number }) {
  const root = useRef<HTMLDivElement>(null);
  const s = 26;
  const paths = kolamPath(size, s);
  const c = (size - 1) * s * 0.5;
  const dots: [number, number][] = [];
  for (let i = 0; i < size; i++) for (let j = 0; j < size; j++) dots.push([i * s - c, j * s - c]);
  const half = c + s * 1.4;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const lines = el.querySelectorAll<SVGPathElement>(".k-line");
      lines.forEach((p) => {
        const len = p.getTotalLength();
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
      });
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 85%", end: "bottom 45%", scrub: 1 } });
      tl.from(".k-dot", { scale: 0, transformOrigin: "50% 50%", stagger: 0.02, ease: "back.out(3)" }).to(lines, { strokeDashoffset: 0, stagger: 0.03, ease: "none" }, "<0.3");
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={root} className="relative flex items-center justify-center py-16" style={{ background: bg }} aria-hidden>
      <div className="absolute inset-x-6 top-1/2 h-px md:inset-x-16" style={{ background: `linear-gradient(90deg, transparent, ${color}55 30%, transparent 45%, transparent 55%, ${color}55 70%, transparent)` }} />
      <svg width={half * 2} height={half * 2} viewBox={`${-half} ${-half} ${half * 2} ${half * 2}`} className="relative">
        {dots.map(([x, y], i) => (
          <circle key={i} className="k-dot" cx={x} cy={y} r={2.2} fill={color} />
        ))}
        {paths.map((d, i) => (
          <path key={i} className="k-line" d={d} fill="none" stroke={color} strokeWidth={1.4} strokeLinecap="round" />
        ))}
      </svg>
    </div>
  );
}
