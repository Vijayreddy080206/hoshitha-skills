"use client";

import { useEffect, useRef } from "react";

/**
 * Mavilai thoranam: the string of mango leaves and marigolds tied across every
 * South Indian doorway on an auspicious day. It hangs at the top of the home page,
 * sways gently, and swings with the speed of your scroll.
 */
export default function Thoranam({ count = 25 }: { count?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let last = scrollY;
    let v = 0;
    let raf = 0;
    const loop = () => {
      const y = scrollY;
      v += (y - last - v) * 0.1;
      last = y;
      ref.current?.style.setProperty("--swing", `${Math.max(-14, Math.min(14, v * 0.6))}deg`);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div ref={ref} className="pointer-events-none absolute inset-x-0 top-0 z-[8] h-32 overflow-hidden" aria-hidden>
      {/* the cord */}
      <svg className="absolute inset-x-0 top-0 h-10 w-full" preserveAspectRatio="none" viewBox="0 0 1000 40">
        <path d="M0 6 Q250 26 500 10 T1000 8" fill="none" stroke="#c9963f" strokeWidth="2.2" />
        <path d="M0 9 Q250 29 500 13 T1000 11" fill="none" stroke="#7a5418" strokeWidth="1" opacity="0.6" />
      </svg>
      <div className="absolute inset-x-0 top-1 flex justify-between px-1">
        {Array.from({ length: count }, (_, i) => {
          const marigold = i % 3 === 1;
          const sag = Math.sin((i / (count - 1)) * Math.PI) * 14;
          return (
            <div
              key={i}
              className="origin-top"
              style={{
                transform: `translateY(${sag}px) rotate(var(--swing, 0deg))`,
                transition: "transform 0.6s cubic-bezier(.2,1.4,.4,1)",
              }}
            >
              <div className="origin-top animate-[hb-sway_4s_ease-in-out_infinite]" style={{ animationDelay: `${(i % 7) * -0.55}s` }}>
                {marigold ? (
                  <svg width="26" height="64" viewBox="0 0 26 64">
                    <line x1="13" y1="0" x2="13" y2="20" stroke="#7a5418" strokeWidth="1" />
                    {[22, 34, 46].map((cy, k) => (
                      <g key={cy}>
                        <circle cx="13" cy={cy} r={k === 1 ? 8 : 7} fill={k === 1 ? "#ff9f1c" : "#ffb627"} />
                        {Array.from({ length: 10 }, (_, j) => (
                          <circle key={j} cx={(13 + Math.cos((j / 10) * Math.PI * 2) * 5).toFixed(2)} cy={(cy + Math.sin((j / 10) * Math.PI * 2) * 5).toFixed(2)} r="2.6" fill={k === 1 ? "#e85d04" : "#ff9f1c"} opacity="0.85" />
                        ))}
                        <circle cx="13" cy={cy} r="2" fill="#b5480a" />
                      </g>
                    ))}
                    <path d="M13 54 q-3 5 0 9 q3 -4 0 -9" fill="#f6f0e1" />
                  </svg>
                ) : (
                  <svg width="22" height="72" viewBox="0 0 22 72">
                    <line x1="11" y1="0" x2="11" y2="8" stroke="#7a5418" strokeWidth="1" />
                    <defs>
                      <linearGradient id={`leaf${i}`} x1="0" x2="1">
                        <stop offset="0" stopColor="#1f5e1a" />
                        <stop offset="0.5" stopColor="#3f8f2a" />
                        <stop offset="1" stopColor="#235f1d" />
                      </linearGradient>
                    </defs>
                    {/* mango leaf, folded over the cord */}
                    <path d="M11 6 C2 20 3 46 11 70 C19 46 20 20 11 6 Z" fill={`url(#leaf${i})`} />
                    <path d="M11 8 L11 68" stroke="#9fd07a" strokeWidth="0.7" opacity="0.7" />
                    {[18, 28, 38, 48, 58].map((y) => (
                      <path key={y} d={`M11 ${y} L6 ${y - 5} M11 ${y} L16 ${y - 5}`} stroke="#9fd07a" strokeWidth="0.4" opacity="0.5" />
                    ))}
                  </svg>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
