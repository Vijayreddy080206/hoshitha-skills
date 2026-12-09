"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import Media from "@/frontend/components/media/Media";
import { Crest } from "@/frontend/components/brand/Logo";
import { assetFile, type AssetId } from "@/shared/assets";
import { useExperience } from "@/frontend/state/experience";
import { useT } from "@/frontend/i18n";
import { getLenis } from "@/frontend/providers/Providers";

/**
 * Shot 1 — the royal film. Four films (H1–H4) play in turn, each from its first frame:
 * the Durbar Hall, the pallu, the fort at golden hour, the mirror palace. Just before a
 * film ends the next one rises over it like a curtain being drawn up, while the old one
 * sinks back into the dark. The words sit low and to the left, so the women and the silk
 * always have the centre of the frame.
 */
const FILMS: { id: AssetId; numeral: string; title: string; tint: string }[] = [
  { id: "H1", numeral: "I", title: "The Durbar Hall", tint: "linear-gradient(160deg,#1d160d,#0c0a07)" },
  { id: "H2", numeral: "II", title: "The Pallu", tint: "linear-gradient(160deg,#2a0b11,#0e0507)" },
  { id: "H3", numeral: "III", title: "The Fort at Golden Hour", tint: "linear-gradient(160deg,#2d1f0e,#120b05)" },
  { id: "H4", numeral: "IV", title: "The Mirror Palace", tint: "linear-gradient(160deg,#1c0b0f,#0a0506)" },
];
/** seconds a film holds while it is still a labelled placeholder */
const HOLD = 7.5;
/** the next film starts rising this long before the current one ends */
const LEAD = 1.5;
const RISE = 1.7;

export default function RoyalFilm() {
  const t = useT();
  const openingDone = useExperience((s) => s.openingDone);
  const unveiling = useExperience((s) => s.unveiling);
  const [i, setI] = useState(0);
  const root = useRef<HTMLElement>(null);
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const vids = useRef<(HTMLVideoElement | null)[]>([]);
  const cur = useRef(0);
  const prev = useRef(0);
  const started = useRef(false);
  const visible = useRef(true);
  const switching = useRef(false);
  const clock = useRef(0);

  const playOnly = (k: number, keep = -1) =>
    vids.current.forEach((v, j) => {
      if (!v) return;
      if (j === k) v.play().catch(() => {});
      else if (j !== keep) v.pause();
    });

  // the first film waits, on its first frame, until the visitor starts rolling the silk away
  useEffect(() => {
    if (!unveiling || started.current) return;
    started.current = true;
    if (visible.current) playOnly(cur.current);
  }, [unveiling]);

  // the curtain-rise transition, and only the films on screen play
  useEffect(() => {
    const from = prev.current;
    prev.current = i;
    cur.current = i;
    switching.current = false;
    clock.current = 0;
    const inEl = layers.current[i];
    const outEl = layers.current[from];
    if (!inEl) return;
    layers.current.forEach((el, k) => el && (el.style.zIndex = k === i ? "3" : k === from ? "2" : "1"));
    const inV = vids.current[i];
    if (from === i) {
      gsap.set(inEl, { clipPath: "inset(0% 0 0 0)" });
      gsap.set(inEl.firstElementChild, { scale: 1.05 });
      return;
    }
    if (inV) inV.currentTime = 0;
    if (started.current && visible.current) playOnly(i, from);
    const tl = gsap.timeline();
    tl.fromTo(inEl, { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: RISE, ease: "expo.inOut" }, 0);
    tl.fromTo(inEl.firstElementChild, { scale: 1.16, yPercent: 6 }, { scale: 1.05, yPercent: 0, duration: 2.2, ease: "expo.out" }, 0);
    if (outEl) tl.to(outEl.firstElementChild, { scale: 1.1, yPercent: -4, filter: "brightness(0.4)", duration: RISE, ease: "expo.inOut" }, 0);
    tl.call(() => vids.current[from]?.pause(), [], RISE + 0.05);
    tl.set(outEl?.firstElementChild ?? {}, { filter: "brightness(1)", scale: 1.05, yPercent: 0 });
    // a slow drift while it holds
    tl.to(inEl.firstElementChild, { scale: 1, duration: 8, ease: "none" }, RISE);
    return () => {
      tl.kill();
    };
  }, [i]);

  // the film's own clock decides when the next one rises
  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        visible.current = e.isIntersecting;
        const v = vids.current[cur.current];
        if (!v || !started.current) return;
        if (e.isIntersecting) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.15 },
    );
    if (root.current) io.observe(root.current);
    const tick = (_: number, deltaMs: number) => {
      if (!started.current || !visible.current || document.hidden || switching.current) return;
      const k = cur.current;
      const v = vids.current[k];
      let p: number;
      if (v) {
        if (!v.duration) return;
        p = v.currentTime / Math.max(1, v.duration - LEAD);
      } else {
        clock.current += deltaMs / 1000;
        p = clock.current / HOLD;
      }
      if (p >= 1) {
        switching.current = true;
        setI((k + 1) % FILMS.length);
      }
    };
    gsap.ticker.add(tick);
    return () => {
      io.disconnect();
      gsap.ticker.remove(tick);
    };
  }, []);

  // the words rise once the silk has lifted away
  useEffect(() => {
    if (!openingDone || !root.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".rf-line", { y: 0, yPercent: 115 }, { y: 0, yPercent: 0, duration: 1.6, ease: "expo.out", stagger: 0.12, delay: 0.15 });
      gsap.fromTo(".rf-fade", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 1.4, ease: "expo.out", stagger: 0.1, delay: 0.45 });
    }, root);
    return () => ctx.revert();
  }, [openingDone]);

  return (
    <section ref={root} id="top" className="hb-grain relative h-[100svh] min-h-[560px] overflow-hidden bg-noir" data-tone="dark" aria-label="The royal film">
      {FILMS.map((f, k) => {
        const file = assetFile(f.id);
        return (
          <div
            key={f.id}
            ref={(el) => {
              layers.current[k] = el;
            }}
            className="absolute inset-0 overflow-hidden"
            style={{ clipPath: k === 0 ? "inset(0% 0 0 0)" : "inset(100% 0 0 0)", zIndex: k === 0 ? 3 : 1 }}
          >
            {file?.kind === "video" ? (
              <div className="absolute inset-0">
                <video
                  ref={(el) => {
                    vids.current[k] = el;
                  }}
                  src={file.src}
                  poster={file.poster}
                  className="h-full w-full object-cover"
                  muted
                  playsInline
                  preload={k === 0 ? "auto" : "metadata"}
                  aria-label={f.title}
                />
              </div>
            ) : (
              <Media id={f.id} className="absolute inset-0" tint={f.tint} align="top-left" priority={k === 0} />
            )}
          </div>
        );
      })}

      {/* veils: the header reads at the top, the words at the lower left; the centre stays clear */}
      <div className="pointer-events-none absolute inset-0 z-[4] bg-[linear-gradient(180deg,rgba(11,9,7,0.6)_0%,rgba(11,9,7,0)_19%,rgba(11,9,7,0)_52%,rgba(11,9,7,0.82)_100%)]" />
      <div className="pointer-events-none absolute inset-0 z-[4] bg-[radial-gradient(ellipse_75%_65%_at_0%_100%,rgba(11,9,7,0.6),rgba(11,9,7,0)_70%)]" />

      <div className="absolute inset-x-0 bottom-0 z-[5] px-6 pb-[max(6.2rem,13svh)] md:px-[5vw] md:pb-[max(7rem,14svh)]">
        <div className="rf-fade flex items-center gap-4 opacity-0 md:gap-5">
          <Crest className="h-12 md:h-[4.4rem]" foil />
          <span className="h-px w-8 bg-gold/50 md:w-12" />
          <p className="text-[0.58rem] uppercase tracking-[0.38em] text-gold-light/90 md:text-[0.66rem] md:tracking-[0.45em]">{t("hero.eyebrow")}</p>
        </div>
        <h1 className="font-royal mt-5 text-[clamp(2.7rem,6.6vw,7.4rem)] font-normal uppercase italic leading-[0.9] tracking-[-0.01em] text-ivory md:mt-7">
          <span className="block overflow-hidden pb-[0.06em]">
            <span className="rf-line block" style={{ transform: "translateY(115%)" }}>
              {t("hero.title1")}
            </span>
          </span>
          <span className="block overflow-hidden pb-[0.06em] pl-[0.9em]">
            <span className="rf-line text-gold-foil block" style={{ transform: "translateY(115%)" }}>
              {t("hero.title2")}
            </span>
          </span>
        </h1>
        <div className="rf-fade mt-8 flex items-center gap-7 opacity-0 md:mt-10">
          <Link href="/collection" className="hb-oval text-ivory hover:bg-ivory hover:text-noir" data-cursor>
            {t("hero.cta")}
          </Link>
          <button onClick={() => getLenis()?.scrollTo("#story", { duration: 1.8 })} className="hb-link-in hidden text-[0.66rem] uppercase tracking-[0.3em] text-ivory/75 hover:text-gold-light sm:inline">
            {t("nav.story")}
          </button>
        </div>
      </div>

    </section>
  );
}
