"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import Logo from "@/components/brand/Logo";
import { LANGS, useLang, useT } from "@/lib/i18n";
import { useShop } from "@/lib/shop";
import { WEAVES } from "@/lib/catalog";
import { getLenis } from "@/components/providers/Providers";
import { usePathname, useRouter } from "next/navigation";

function Icon({ d, className }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className ?? "h-5 w-5"} fill="none" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}
const ICONS = {
  heart: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z",
  bag: "M5 8h14l-1 12H6L5 8zm4 0V6a3 3 0 0 1 6 0v2",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 8a7 7 0 0 1 14 0",
  globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zm-9-9h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z",
};

function LanguageSwitch() {
  const { lang, setLang } = useLang();
  const t = useT();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    window.addEventListener("click", close);
    return () => window.removeEventListener("click", close);
  }, []);
  const current = LANGS.find((l) => l.code === lang)!;
  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-full px-2 py-1 text-[0.7rem] uppercase tracking-[0.2em] transition hover:text-zari-light"
        aria-label={t("lang.label")}
        aria-expanded={open}
      >
        <Icon d={ICONS.globe} className="h-4 w-4" />
        <span className="hidden sm:inline">{current.native}</span>
      </button>
      <div
        className={`absolute right-0 top-full mt-3 w-48 origin-top-right overflow-hidden rounded-2xl border border-zari/25 bg-ink/95 p-2 backdrop-blur-xl transition-all duration-300 ${open ? "scale-100 opacity-100" : "pointer-events-none scale-95 opacity-0"}`}
        role="menu"
      >
        <p className="px-3 pb-2 pt-1 text-[0.6rem] uppercase tracking-[0.35em] text-zari/70">{t("lang.label")}</p>
        {LANGS.map((l) => (
          <button
            key={l.code}
            role="menuitemradio"
            aria-checked={l.code === lang}
            onClick={() => {
              setLang(l.code);
              setOpen(false);
            }}
            className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition hover:bg-zari/10 ${l.code === lang ? "text-zari-light" : "text-ivory/80"}`}
          >
            <span>{l.native}</span>
            <span className="text-[0.6rem] uppercase tracking-widest text-ivory/40">{l.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/** Full-screen menu: four silk pleats, one per weave, fan open like a saree's pleats. */
function PleatMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const t = useT();
  const router = useRouter();
  const path = usePathname();
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const pleats = el.querySelectorAll(".pleat");
    if (open) {
      gsap.set(el, { visibility: "visible" });
      gsap.fromTo(pleats, { rotateY: -92, opacity: 0 }, { rotateY: 0, opacity: 1, duration: 1.1, ease: "expo.out", stagger: 0.08 });
      gsap.fromTo(el.querySelectorAll(".menu-fade"), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8, delay: 0.35, stagger: 0.05 });
    } else {
      gsap.to(pleats, { rotateY: 92, opacity: 0, duration: 0.6, ease: "power3.in", stagger: { each: 0.05, from: "end" } });
      gsap.to(el, { visibility: "hidden", delay: 0.85 });
    }
  }, [open]);

  const go = (hash: string) => {
    onClose();
    if (path !== "/") {
      router.push("/" + hash);
      return;
    }
    setTimeout(() => getLenis()?.scrollTo(hash, { duration: 2 }), 450);
  };

  return (
    <div ref={root} className="invisible fixed inset-0 z-[60] bg-ink/70 backdrop-blur-md" style={{ perspective: "1400px" }} aria-hidden={!open}>
      <div className="grid h-full grid-cols-1 md:grid-cols-4">
        {WEAVES.map((w, i) => (
          <button
            key={w.id}
            onClick={() => go(`#weave-${w.id}`)}
            className="pleat group relative flex origin-left flex-col justify-end overflow-hidden px-6 pb-8 text-left md:px-8 md:pb-16"
            style={{ background: `linear-gradient(180deg, ${w.theme.bg2}, ${w.theme.bg})`, color: w.theme.text, transformStyle: "preserve-3d" }}
          >
            <span className="absolute inset-y-0 right-0 w-3 opacity-60" style={{ background: `repeating-linear-gradient(180deg, ${w.theme.accent} 0 2px, transparent 2px 9px)` }} />
            <span className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,0.25),transparent_30%,rgba(255,255,255,0.06)_60%,rgba(0,0,0,0.3))]" />
            <span className="relative text-[0.6rem] uppercase tracking-[0.4em] opacity-70">0{i + 1} · {w.region}</span>
            <span className="relative mt-3 text-4xl opacity-90 transition-transform duration-700 group-hover:-translate-y-2 md:text-5xl">{w.native}</span>
            <span className="font-display relative mt-2 text-3xl font-light md:text-4xl">{w.name}</span>
            <span className="font-display relative mt-1 text-lg italic opacity-70">{w.title}</span>
          </button>
        ))}
      </div>
      <div className="menu-fade absolute inset-x-0 top-0 flex items-center justify-between px-6 py-5 md:px-10">
        <span />
        <button onClick={onClose} className="rounded-full border border-ivory/30 px-5 py-2 text-[0.65rem] uppercase tracking-[0.4em] text-ivory hover:border-zari hover:text-zari-light">
          {t("nav.close")}
        </button>
      </div>
      <nav className="menu-fade absolute bottom-6 left-1/2 hidden -translate-x-1/2 gap-8 text-[0.65rem] uppercase tracking-[0.4em] text-ivory/80 md:flex">
        <Link href="/collection" onClick={onClose} className="hover:text-zari-light">{t("nav.collection")}</Link>
        <button onClick={() => go("#festivals")} className="hover:text-zari-light">{t("nav.festivals")}</button>
        <Link href="/compare" onClick={onClose} className="hover:text-zari-light">{t("nav.compare")}</Link>
        <Link href="/wishlist" onClick={onClose} className="hover:text-zari-light">{t("nav.wishlist")}</Link>
      </nav>
    </div>
  );
}

export default function Header() {
  const t = useT();
  const bag = useShop((s) => s.bag);
  const wish = useShop((s) => s.wishlist);
  const setBagOpen = useShop((s) => s.setBagOpen);
  const [menu, setMenu] = useState(false);
  const path = usePathname();
  const router = useRouter();
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);

  const [light, setLight] = useState(false);
  useEffect(() => {
    let last = 0;
    let raf = 0;
    // read the tone of whatever section is passing under the header
    const readTone = () => {
      raf = 0;
      const hits = document.elementsFromPoint(window.innerWidth / 2, 48);
      const under = hits.find((el) => !el.closest("header"));
      setLight(under?.closest("[data-tone]")?.getAttribute("data-tone") === "light");
    };
    const onScroll = () => {
      const y = window.scrollY;
      setSolid(y > 60);
      setHidden(y > last && y > 400);
      last = y;
      if (!raf) raf = requestAnimationFrame(readTone);
    };
    // pages stream in, so look again as they settle
    const timers = [0, 150, 600, 1500].map((ms) => setTimeout(readTone, ms));
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      timers.forEach(clearTimeout);
      cancelAnimationFrame(raf);
    };
  }, [path]);
  const lightNow = light && !menu;

  const count = bag.reduce((n, b) => n + b.qty, 0);
  const goWeaves = () => (path === "/" ? getLenis()?.scrollTo("#weaves", { duration: 2 }) : router.push("/#weaves"));

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-[70] transition-[transform,background-color] duration-700 ease-[var(--ease-silk)] ${hidden && !menu ? "-translate-y-full" : ""} ${solid && !menu ? (lightNow ? "bg-ivory/75 backdrop-blur-xl" : "bg-ink/70 backdrop-blur-xl") : ""} ${lightNow ? "hdr-light" : ""}`}
      >
        <div className="mx-auto grid h-16 grid-cols-[1fr_auto_1fr] items-center px-4 md:h-20 md:px-10">
          <div className="flex items-center gap-6">
            <button onClick={() => setMenu((m) => !m)} className={`group flex items-center gap-3 text-[0.68rem] uppercase tracking-[0.35em] transition-colors duration-500 ${lightNow ? "text-ink" : "text-ivory/90"}`} aria-expanded={menu} aria-label={t("nav.menu")}>
              <span className="relative flex h-4 w-6 flex-col justify-between">
                {/* three pleats */}
                <span className={`h-px w-full bg-zari transition-transform duration-500 ${menu ? "translate-y-[7.5px] rotate-45" : ""}`} />
                <span className={`h-px w-4 bg-zari transition-all duration-500 group-hover:w-full ${menu ? "opacity-0" : ""}`} />
                <span className={`h-px w-full bg-zari transition-transform duration-500 ${menu ? "-translate-y-[7.5px] -rotate-45" : ""}`} />
              </span>
              <span className="hidden sm:inline">{menu ? t("nav.close") : t("nav.menu")}</span>
            </button>
            <nav className={`hidden items-center gap-6 whitespace-nowrap text-[0.66rem] uppercase tracking-[0.32em] transition-colors duration-500 xl:flex ${lightNow ? "text-ink/70" : "text-ivory/70"}`}>
              <button onClick={goWeaves} className={`uppercase transition ${lightNow ? "hover:text-maroon" : "hover:text-zari-light"}`}>{t("nav.weaves")}</button>
              <Link href="/collection" className={`transition ${lightNow ? "hover:text-maroon" : "hover:text-zari-light"} ${path === "/collection" ? "underline decoration-zari underline-offset-8" : ""}`}>
                {t("nav.collection")}
              </Link>
              <button onClick={() => (path === "/" ? getLenis()?.scrollTo("#festivals", { duration: 2 }) : router.push("/#festivals"))} className={`uppercase transition ${lightNow ? "hover:text-maroon" : "hover:text-zari-light"}`}>
                {t("nav.festivals")}
              </button>
            </nav>
          </div>
          <Link href="/" aria-label="Hoshitha Boutique — home" className="transition-opacity hover:opacity-80">
            <Logo variant="horizontal" />
          </Link>
          <div className={`flex items-center justify-end gap-1 transition-colors duration-500 sm:gap-3 ${lightNow ? "text-ink/85" : "text-ivory/85"}`}>
            <LanguageSwitch />
            <Link href="/wishlist" className="relative rounded-full p-2 transition hover:text-zari-light" aria-label={t("nav.wishlist")}>
              <Icon d={ICONS.heart} />
              {wish.length > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-zari px-1 text-[0.55rem] font-semibold text-ink">{wish.length}</span>}
            </Link>
            <button onClick={() => setBagOpen(true)} className="relative rounded-full p-2 transition hover:text-zari-light" aria-label={t("nav.cart")}>
              <Icon d={ICONS.bag} />
              {count > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-zari px-1 text-[0.55rem] font-semibold text-ink">{count}</span>}
            </button>
            <Link href="/account" className="hidden rounded-full p-2 transition hover:text-zari-light sm:block" aria-label={t("nav.account")}>
              <Icon d={ICONS.user} />
            </Link>
          </div>
        </div>
        <div className={`h-px bg-gradient-to-r from-transparent via-zari/40 to-transparent transition-opacity duration-700 ${solid ? "opacity-100" : "opacity-0"}`} />
      </header>
      <PleatMenu open={menu} onClose={() => setMenu(false)} />
    </>
  );
}
