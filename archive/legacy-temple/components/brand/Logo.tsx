import { gopuram, lotus } from "@/lib/motifs";

const MARK_PATHS = [
  // thoranam (temple arch) frame
  "M24 206 V96 Q24 30 100 14 Q176 30 176 96 V206",
  "M34 206 V98 Q34 42 100 26 Q166 42 166 98 V206",
  // bindu at the arch apex
  "M100 4 m-4 0 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0",
  ...gopuram({ cx: 100, base: 160, width: 74, height: 118, tiers: 4, detail: 0.45 }),
  ...lotus(100, 182, 44, 7),
  "M44 206 H156",
];

type Props = {
  variant?: "mark" | "full" | "horizontal";
  className?: string;
  title?: string;
  strokeWidth?: number;
};

export function LogoMark({ className, strokeWidth = 2.2 }: { className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 200 214" className={className} aria-hidden="true" fill="none">
      <defs>
        <linearGradient id="hb-zari" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6dc9a" />
          <stop offset="0.45" stopColor="#d4a548" />
          <stop offset="0.7" stopColor="#fff1c4" />
          <stop offset="1" stopColor="#b9832e" />
        </linearGradient>
      </defs>
      <g stroke="url(#hb-zari)" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        {MARK_PATHS.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
    </svg>
  );
}

export default function Logo({ variant = "full", className, title = "Hoshitha Boutique" }: Props) {
  if (variant === "mark") return <LogoMark className={className} />;
  if (variant === "horizontal") {
    return (
      <span className={`inline-flex items-center gap-3 ${className ?? ""}`} aria-label={title} role="img">
        <LogoMark className="h-10 w-auto" strokeWidth={3} />
        <span className="flex flex-col leading-none">
          <span className="font-display-caps text-[1.15rem] tracking-[0.32em] text-zari">HOSHITHA</span>
          <span className="mt-1 flex items-center gap-2 text-[0.52rem] tracking-[0.62em] text-zari/80">
            <span className="h-px w-3 bg-current" />
            BOUTIQUE
            <span className="h-px w-3 bg-current" />
          </span>
        </span>
      </span>
    );
  }
  return (
    <span className={`inline-flex flex-col items-center ${className ?? ""}`} aria-label={title} role="img">
      <LogoMark className="h-24 w-auto" />
      <span className="font-display-caps mt-4 text-3xl tracking-[0.38em] text-zari">HOSHITHA</span>
      <span className="mt-2 flex items-center gap-3 text-[0.65rem] tracking-[0.7em] text-zari/80">
        <span className="text-[0.5rem]">◆</span>BOUTIQUE<span className="text-[0.5rem]">◆</span>
      </span>
    </span>
  );
}
