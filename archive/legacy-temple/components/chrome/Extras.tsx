"use client";

import { useEffect, useRef } from "react";
import { whatsappLink } from "@/lib/site";
import { useT } from "@/lib/i18n";

/** Floating WhatsApp: a gold seal that breathes. */
export function WhatsAppButton() {
  const t = useT();
  return (
    <a
      href={whatsappLink("Namaste Hoshitha Boutique! I'd like help choosing a saree.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t("product.whatsapp")}
      className="group fixed bottom-5 right-5 z-[65] flex items-center gap-3 md:bottom-8 md:right-8"
    >
      <span className="pointer-events-none hidden translate-x-2 rounded-full bg-ink/80 px-4 py-2 text-[0.62rem] uppercase tracking-[0.3em] text-zari-light opacity-0 backdrop-blur transition-all duration-500 group-hover:translate-x-0 group-hover:opacity-100 md:block">
        {t("product.whatsapp")}
      </span>
      <span className="relative grid h-14 w-14 place-items-center rounded-full border border-zari/60 bg-[#0f3b26] shadow-[0_10px_40px_-10px_rgba(37,211,102,0.6)] transition-transform duration-500 group-hover:scale-110">
        <span className="absolute inset-0 animate-ping rounded-full border border-zari/30 [animation-duration:3s]" />
        <svg viewBox="0 0 32 32" className="h-6 w-6 fill-ivory" aria-hidden>
          <path d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.6a10.6 10.6 0 0 1-5.4-1.5l-.4-.2-3.9 1 1-3.8-.2-.4A10.6 10.6 0 1 1 16 26.6zm5.8-7.9c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7 0a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 0 0-.9.4 3.6 3.6 0 0 0-1.1 2.7 6.3 6.3 0 0 0 1.3 3.3 14.4 14.4 0 0 0 5.5 4.9c2 .9 2.8.9 3.9.8a3.3 3.3 0 0 0 2.1-1.5 2.7 2.7 0 0 0 .2-1.5c-.1-.1-.3-.2-.6-.4z" />
        </svg>
      </span>
    </a>
  );
}

/** Shuttle cursor: a tiny loom shuttle that trails a gold zari thread. */
export function ShuttleCursor() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.documentElement.classList.add("hb-cursor");
    const c = canvas.current!;
    const ctx = c.getContext("2d")!;
    const dpr = Math.min(2, window.devicePixelRatio);
    const resize = () => {
      c.width = innerWidth * dpr;
      c.height = innerHeight * dpr;
    };
    resize();
    window.addEventListener("resize", resize);
    const pts: { x: number; y: number }[] = [];
    let mx = -100, my = -100, x = -100, y = -100, hot = 0, target = 0;
    const onMove = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      const el = e.target as HTMLElement;
      target = el.closest("a,button,[data-cursor]") ? 1 : 0;
    };
    window.addEventListener("pointermove", onMove);
    let raf = 0;
    const loop = () => {
      x += (mx - x) * 0.28;
      y += (my - y) * 0.28;
      hot += (target - hot) * 0.15;
      pts.unshift({ x, y });
      if (pts.length > 22) pts.pop();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      if (pts.length > 2) {
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length - 1; i++) {
          const xc = (pts[i].x + pts[i + 1].x) / 2;
          const yc = (pts[i].y + pts[i + 1].y) / 2;
          ctx.quadraticCurveTo(pts[i].x, pts[i].y, xc, yc);
        }
        const g = ctx.createLinearGradient(pts[0].x, pts[0].y, pts[pts.length - 1].x, pts[pts.length - 1].y);
        g.addColorStop(0, "rgba(243,216,154,0.95)");
        g.addColorStop(1, "rgba(216,173,90,0)");
        ctx.strokeStyle = g;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
      const d = dot.current;
      if (d) {
        const dx = pts[0].x - (pts[3]?.x ?? pts[0].x);
        const dy = pts[0].y - (pts[3]?.y ?? pts[0].y);
        const ang = Math.atan2(dy, dx) * (180 / Math.PI);
        d.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) rotate(${ang}deg) scale(${1 + hot * 1.6})`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", resize);
      document.documentElement.classList.remove("hb-cursor");
    };
  }, []);
  return (
    <>
      <canvas ref={canvas} className="pointer-events-none fixed inset-0 z-[200] h-full w-full" aria-hidden />
      <div ref={dot} className="pointer-events-none fixed left-0 top-0 z-[201] hidden md:block" aria-hidden>
        <svg width="22" height="10" viewBox="0 0 22 10">
          <path d="M1 5 Q6 0.5 11 1 Q16 0.5 21 5 Q16 9.5 11 9 Q6 9.5 1 5z" fill="#d8ad5a" stroke="#fff1c4" strokeWidth="0.6" />
          <rect x="8" y="3.6" width="6" height="2.8" rx="1.4" fill="#5a0f1c" />
        </svg>
      </div>
    </>
  );
}
