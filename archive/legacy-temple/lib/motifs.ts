/**
 * Hoshitha Boutique — temple motif geometry.
 * One source of truth for the gopuram + lotus + vine line-art used by
 * the logo (SVG) and the silk embroidery in the opening (Canvas Path2D).
 * Every function returns SVG path strings in drawing order, so the
 * embroidery can "stitch" them one after another.
 */

const f = (n: number) => Math.round(n * 10) / 10;

export type GopuramOpts = {
  cx: number;
  base: number; // y of the ground line
  width: number; // width of the base
  height: number; // total height incl. crown
  tiers?: number;
  detail?: number; // 0..1 — how many niches / pilasters
};

export function gopuram({ cx, base, width: W, height: H, tiers = 6, detail = 1 }: GopuramOpts): string[] {
  const p: string[] = [];
  const baseH = H * 0.2;
  const crownH = H * 0.15;
  const th = (H - baseH - crownH) / tiers;
  const bx0 = cx - W / 2;
  const bx1 = cx + W / 2;

  // plinth + base block
  p.push(`M${f(bx0 - W * 0.08)} ${f(base)} H${f(bx1 + W * 0.08)}`);
  p.push(`M${f(bx0)} ${f(base)} V${f(base - baseH)} H${f(bx1)} V${f(base)}`);
  // pilasters
  if (detail > 0.3) {
    for (let k = 1; k < 8; k++) {
      if (k === 3 || k === 4 || k === 5) continue;
      const x = bx0 + (W * k) / 8;
      p.push(`M${f(x)} ${f(base)} V${f(base - baseH * 0.86)}`);
    }
  }
  // doorway
  const dw = W * 0.18;
  const dh = baseH * 0.82;
  p.push(
    `M${f(cx - dw / 2)} ${f(base)} V${f(base - dh * 0.62)} Q${f(cx - dw / 2)} ${f(base - dh)} ${f(cx)} ${f(base - dh)} Q${f(cx + dw / 2)} ${f(base - dh)} ${f(cx + dw / 2)} ${f(base - dh * 0.62)} V${f(base)}`,
  );

  // tiers
  let y = base - baseH;
  let w = W * 0.95;
  for (let i = 0; i < tiers; i++) {
    const wTop = w * 0.83;
    const yTop = y - th;
    const l = cx - w / 2;
    const r = cx + w / 2;
    const lt = cx - wTop / 2;
    const rt = cx + wTop / 2;
    p.push(`M${f(l - th * 0.16)} ${f(y)} H${f(r + th * 0.16)}`); // cornice
    p.push(`M${f(l)} ${f(y)} L${f(lt)} ${f(yTop)} H${f(rt)} L${f(r)} ${f(y)}`);
    const n = Math.max(2, Math.round((7 - i * 0.9) * detail));
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n;
      const yb = y - th * 0.14;
      const mid = (l + (r - l) * t + (lt + (rt - lt) * t)) / 2;
      const nw = ((wTop / n) * 0.5);
      const nh = th * 0.56;
      p.push(
        `M${f(mid - nw / 2)} ${f(yb)} V${f(yb - nh * 0.55)} Q${f(mid - nw / 2)} ${f(yb - nh)} ${f(mid)} ${f(yb - nh * 1.1)} Q${f(mid + nw / 2)} ${f(yb - nh)} ${f(mid + nw / 2)} ${f(yb - nh * 0.55)} V${f(yb)}`,
      );
    }
    y = yTop;
    w = wTop;
  }

  // crown — barrel-vaulted shala
  const sw = w * 1.08;
  const top = y - crownH * 0.88;
  p.push(`M${f(cx - sw / 2 - th * 0.12)} ${f(y)} H${f(cx + sw / 2 + th * 0.12)}`);
  p.push(
    `M${f(cx - sw / 2)} ${f(y)} V${f(y - crownH * 0.3)} Q${f(cx - sw / 2)} ${f(top)} ${f(cx)} ${f(top)} Q${f(cx + sw / 2)} ${f(top)} ${f(cx + sw / 2)} ${f(y - crownH * 0.3)} V${f(y)}`,
  );
  // kirtimukha window on the shala
  const kw = sw * 0.22;
  p.push(
    `M${f(cx - kw / 2)} ${f(y)} V${f(y - crownH * 0.25)} Q${f(cx)} ${f(y - crownH * 0.62)} ${f(cx + kw / 2)} ${f(y - crownH * 0.25)} V${f(y)}`,
  );
  // kalasams
  const kN = 5;
  for (let k = 0; k < kN; k++) {
    const x = cx - sw / 2 + (sw * (k + 0.5)) / kN;
    const u = (x - cx) / (sw / 2);
    const yk = y - crownH * 0.3 - crownH * 0.58 * (1 - u * u);
    const r = crownH * 0.085;
    p.push(
      `M${f(x - r)} ${f(yk)} Q${f(x - r * 1.2)} ${f(yk - r * 1.5)} ${f(x)} ${f(yk - r * 1.7)} Q${f(x + r * 1.2)} ${f(yk - r * 1.5)} ${f(x + r)} ${f(yk)} Z M${f(x)} ${f(yk - r * 1.7)} V${f(yk - r * 3.4)}`,
    );
  }
  return p;
}

/** Lotus fanning upward from (cx, cy). */
export function lotus(cx: number, cy: number, size: number, petals = 5): string[] {
  const p: string[] = [];
  const spread = Math.PI * 0.62;
  for (let i = 0; i < petals; i++) {
    const t = petals === 1 ? 0.5 : i / (petals - 1);
    const a = -spread / 2 + spread * t;
    const L = size * (1 - Math.abs(t - 0.5) * 0.55);
    const dx = Math.sin(a);
    const dy = -Math.cos(a);
    const px = -dy;
    const py = dx;
    const wdt = size * 0.24;
    const tx = cx + dx * L;
    const ty = cy + dy * L;
    const mx = cx + dx * L * 0.48;
    const my = cy + dy * L * 0.48;
    p.push(
      `M${f(cx)} ${f(cy)} Q${f(mx + px * wdt)} ${f(my + py * wdt)} ${f(tx)} ${f(ty)} Q${f(mx - px * wdt)} ${f(my - py * wdt)} ${f(cx)} ${f(cy)}`,
    );
  }
  p.push(`M${f(cx - size * 0.85)} ${f(cy)} Q${f(cx)} ${f(cy + size * 0.32)} ${f(cx + size * 0.85)} ${f(cy)}`);
  return p;
}

/** A curling vine scroll (like zari creepers) starting at (x, y). dir = 1 curls right, -1 left. */
export function vine(x: number, y: number, size: number, dir = 1): string[] {
  const pts: string[] = [];
  const turns = 1.6;
  const steps = 60;
  let d = `M${f(x)} ${f(y)}`;
  // a sweeping stem then a spiral
  const sx = x + dir * size * 0.9;
  const sy = y - size * 0.1;
  d += ` Q${f(x + dir * size * 0.45)} ${f(y + size * 0.35)} ${f(sx)} ${f(sy)}`;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const a = -Math.PI / 2 + dir * t * turns * Math.PI * 2;
    const r = size * 0.42 * (1 - t * 0.85);
    const cx = sx;
    const cy = sy - size * 0.42;
    d += ` L${f(cx + Math.cos(a) * r * dir)} ${f(cy - Math.sin(a) * r)}`;
  }
  pts.push(d);
  // small leaf on the stem
  const lx = x + dir * size * 0.42;
  const ly = y + size * 0.16;
  pts.push(
    `M${f(lx)} ${f(ly)} Q${f(lx + dir * size * 0.1)} ${f(ly + size * 0.28)} ${f(lx + dir * size * 0.32)} ${f(ly + size * 0.2)} Q${f(lx + dir * size * 0.2)} ${f(ly + size * 0.02)} ${f(lx)} ${f(ly)}`,
  );
  return pts;
}

/** The full embroidery composition used on the opening silk, in a 1000×1000 box. */
export function templeEmblem(): string[] {
  return [
    ...gopuram({ cx: 500, base: 640, width: 300, height: 470, tiers: 6 }),
    // side shrines
    ...gopuram({ cx: 270, base: 640, width: 90, height: 150, tiers: 2, detail: 0.4 }),
    ...gopuram({ cx: 730, base: 640, width: 90, height: 150, tiers: 2, detail: 0.4 }),
    `M150 640 H850`,
    ...lotus(500, 735, 110, 7),
    ...vine(470, 760, 150, -1),
    ...vine(530, 760, 150, 1),
  ];
}

/* ------------------------------------------------------------------ *
 *  Detailed emblem for the silk opening — closer to hand zari work:
 *  an eight-tier gopuram with figures in its niches, pillared side
 *  shrines with domed vimanas, a double lotus and curling creepers.
 * ------------------------------------------------------------------ */

function figure(x: number, yb: number, h: number): string[] {
  // a tiny deity in a niche: head, shoulders, body
  const r = h * 0.13;
  return [
    `M${f(x)} ${f(yb - h + r)} m-${f(r)} 0 a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0 a${f(r)} ${f(r)} 0 1 0 -${f(2 * r)} 0`,
    `M${f(x - h * 0.22)} ${f(yb)} L${f(x - h * 0.14)} ${f(yb - h * 0.6)} Q${f(x)} ${f(yb - h * 0.72)} ${f(x + h * 0.14)} ${f(yb - h * 0.6)} L${f(x + h * 0.22)} ${f(yb)}`,
  ];
}

export function gopuramDetailed({ cx, base, width: W, height: H, tiers = 8 }: GopuramOpts): string[] {
  const p: string[] = [];
  const baseH = H * 0.22;
  const crownH = H * 0.13;
  const th = (H - baseH - crownH) / tiers;
  const x0 = cx - W / 2;
  const x1 = cx + W / 2;
  // stepped plinth mouldings
  for (let k = 0; k < 3; k++) {
    const e = W * (0.1 - k * 0.03);
    const y = base - k * baseH * 0.06;
    p.push(`M${f(x0 - e)} ${f(y)} H${f(x1 + e)}`);
  }
  p.push(`M${f(x0)} ${f(base - baseH * 0.12)} V${f(base - baseH)} H${f(x1)} V${f(base - baseH * 0.12)}`);
  p.push(`M${f(x0 - W * 0.02)} ${f(base - baseH * 0.5)} H${f(cx - W * 0.14)} M${f(cx + W * 0.14)} ${f(base - baseH * 0.5)} H${f(x1 + W * 0.02)}`);
  p.push(`M${f(x0 - W * 0.03)} ${f(base - baseH)} H${f(x1 + W * 0.03)}`);
  // pilasters with niches + figures on the base
  for (const side of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      const x = cx + side * (W * 0.2 + k * W * 0.11);
      p.push(`M${f(x - W * 0.035)} ${f(base - baseH * 0.12)} V${f(base - baseH * 0.92)} M${f(x + W * 0.035)} ${f(base - baseH * 0.12)} V${f(base - baseH * 0.92)}`);
      if (k < 2) p.push(...figure(x + side * W * 0.055, base - baseH * 0.55, baseH * 0.32));
    }
  }
  // doorway: nested arches and door leaves
  for (const s of [1, 0.78]) {
    const dw = W * 0.2 * s;
    const dh = baseH * 0.86 * s;
    p.push(`M${f(cx - dw / 2)} ${f(base - baseH * 0.12)} V${f(base - dh * 0.66)} Q${f(cx - dw / 2)} ${f(base - dh)} ${f(cx)} ${f(base - dh)} Q${f(cx + dw / 2)} ${f(base - dh)} ${f(cx + dw / 2)} ${f(base - dh * 0.66)} V${f(base - baseH * 0.12)}`);
  }
  p.push(`M${f(cx)} ${f(base - baseH * 0.12)} V${f(base - baseH * 0.6)}`);

  // tiers
  let y = base - baseH;
  let w = W * 0.94;
  for (let i = 0; i < tiers; i++) {
    const wTop = w * 0.86;
    const yTop = y - th;
    const l = cx - w / 2;
    const r = cx + w / 2;
    const lt = cx - wTop / 2;
    const rt = cx + wTop / 2;
    p.push(`M${f(l - th * 0.2)} ${f(y)} H${f(r + th * 0.2)}`);
    p.push(`M${f(l - th * 0.1)} ${f(y - th * 0.1)} H${f(r + th * 0.1)}`);
    p.push(`M${f(l)} ${f(y - th * 0.1)} L${f(lt)} ${f(yTop)} H${f(rt)} L${f(r)} ${f(y - th * 0.1)}`);
    const n = Math.max(3, 9 - i);
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n;
      const mid = (l + (r - l) * t + (lt + (rt - lt) * t)) / 2;
      const yb = y - th * 0.16;
      const nw = (wTop / n) * 0.62;
      const nh = th * 0.66;
      // kudu arch niche
      p.push(`M${f(mid - nw / 2)} ${f(yb)} V${f(yb - nh * 0.55)} Q${f(mid - nw / 2)} ${f(yb - nh)} ${f(mid)} ${f(yb - nh * 1.12)} Q${f(mid + nw / 2)} ${f(yb - nh)} ${f(mid + nw / 2)} ${f(yb - nh * 0.55)} V${f(yb)}`);
      if (nw > 9 && k % 2 === 0) p.push(...figure(mid, yb - 1, nh * 0.72));
      else p.push(`M${f(mid)} ${f(yb - nh * 0.82)} m-1.6 0 a1.6 1.6 0 1 0 3.2 0 a1.6 1.6 0 1 0 -3.2 0`);
    }
    y = yTop;
    w = wTop;
  }
  // shala crown with horns and kalasams
  const sw = w * 1.12;
  const top = y - crownH * 0.85;
  p.push(`M${f(cx - sw / 2 - th * 0.2)} ${f(y)} H${f(cx + sw / 2 + th * 0.2)}`);
  p.push(`M${f(cx - sw / 2)} ${f(y)} V${f(y - crownH * 0.3)} Q${f(cx - sw / 2)} ${f(top)} ${f(cx)} ${f(top)} Q${f(cx + sw / 2)} ${f(top)} ${f(cx + sw / 2)} ${f(y - crownH * 0.3)} V${f(y)}`);
  for (const s of [-1, 1]) {
    const hx = cx + s * sw / 2;
    p.push(`M${f(hx)} ${f(y - crownH * 0.3)} Q${f(hx + s * crownH * 0.4)} ${f(y - crownH * 0.4)} ${f(hx + s * crownH * 0.3)} ${f(y - crownH * 0.75)}`);
  }
  const kw = sw * 0.24;
  p.push(`M${f(cx - kw / 2)} ${f(y)} V${f(y - crownH * 0.25)} Q${f(cx)} ${f(y - crownH * 0.7)} ${f(cx + kw / 2)} ${f(y - crownH * 0.25)} V${f(y)}`);
  const kN = 7;
  for (let k = 0; k < kN; k++) {
    const x = cx - sw / 2 + (sw * (k + 0.5)) / kN;
    const u = (x - cx) / (sw / 2);
    const yk = y - crownH * 0.3 - crownH * 0.55 * Math.sqrt(Math.max(0, 1 - u * u));
    const rr = crownH * 0.075;
    p.push(`M${f(x - rr)} ${f(yk)} Q${f(x - rr * 1.3)} ${f(yk - rr * 1.5)} ${f(x)} ${f(yk - rr * 1.7)} Q${f(x + rr * 1.3)} ${f(yk - rr * 1.5)} ${f(x + rr)} ${f(yk)} Z M${f(x)} ${f(yk - rr * 1.7)} V${f(yk - rr * 3.6)}`);
  }
  return p;
}

/** A pillared mandapa shrine with a domed vimana. */
function shrine(cx: number, base: number, w: number, h: number): string[] {
  const p: string[] = [];
  const hallH = h * 0.5;
  p.push(`M${f(cx - w / 2 - 6)} ${f(base)} H${f(cx + w / 2 + 6)}`);
  p.push(`M${f(cx - w / 2)} ${f(base - hallH)} H${f(cx + w / 2)}`);
  p.push(`M${f(cx - w / 2 - 5)} ${f(base - hallH - 5)} H${f(cx + w / 2 + 5)}`);
  const cols = 4;
  for (let k = 0; k <= cols; k++) {
    const x = cx - w / 2 + (w * k) / cols;
    p.push(`M${f(x)} ${f(base)} V${f(base - hallH)}`);
    p.push(`M${f(x - 3)} ${f(base - hallH + 4)} H${f(x + 3)}`);
  }
  // vimana
  const vw = w * 0.5;
  const vb = base - hallH - 5;
  p.push(`M${f(cx - vw / 2)} ${f(vb)} V${f(vb - h * 0.16)} H${f(cx + vw / 2)} V${f(vb)}`);
  p.push(`M${f(cx - vw * 0.42)} ${f(vb - h * 0.16)} Q${f(cx - vw * 0.42)} ${f(vb - h * 0.42)} ${f(cx)} ${f(vb - h * 0.44)} Q${f(cx + vw * 0.42)} ${f(vb - h * 0.42)} ${f(cx + vw * 0.42)} ${f(vb - h * 0.16)}`);
  p.push(`M${f(cx)} ${f(vb - h * 0.44)} V${f(vb - h * 0.52)} m-3 0 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0 M${f(cx)} ${f(vb - h * 0.55)} V${f(vb - h * 0.62)}`);
  return p;
}

function creeper(x: number, y: number, size: number, dir: 1 | -1): string[] {
  const out: string[] = [];
  // a long S-curve with three spiral curls and bud dots
  const pts: [number, number][] = [];
  for (let i = 0; i <= 50; i++) {
    const t = i / 50;
    pts.push([x + dir * t * size * 1.6, y + Math.sin(t * Math.PI * 2) * size * 0.18 + t * size * 0.05]);
  }
  out.push("M" + pts.map(([a, b]) => `${f(a)} ${f(b)}`).join(" L"));
  for (let c = 0; c < 3; c++) {
    const t = 0.25 + c * 0.3;
    const [sx, sy] = pts[Math.round(t * 50)];
    const up = c % 2 === 0 ? -1 : 1;
    let d = `M${f(sx)} ${f(sy)}`;
    for (let i = 1; i <= 30; i++) {
      const k = i / 30;
      const a = k * Math.PI * 3.2;
      const r = size * 0.16 * (1 - k * 0.85);
      d += ` L${f(sx + dir * Math.sin(a) * r + dir * k * size * 0.08)} ${f(sy + up * (size * 0.16 - Math.cos(a) * r))}`;
    }
    out.push(d);
    out.push(`M${f(sx + dir * size * 0.12)} ${f(sy - up * size * 0.06)} m-2.4 0 a2.4 2.4 0 1 0 4.8 0 a2.4 2.4 0 1 0 -4.8 0`);
  }
  return out;
}

export function templeEmblemDetailed(): string[] {
  return [
    ...gopuramDetailed({ cx: 500, base: 640, width: 330, height: 560, tiers: 8 }),
    ...shrine(282, 640, 120, 190),
    ...shrine(718, 640, 120, 190),
    ...shrine(175, 640, 70, 120),
    ...shrine(825, 640, 70, 120),
    `M90 640 H910`,
    `M120 648 H880`,
    ...lotus(500, 720, 118, 9),
    ...lotus(500, 720, 72, 5),
    ...creeper(468, 742, 150, -1),
    ...creeper(532, 742, 150, 1),
    `M500 742 V800 m-3 0 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0`,
  ];
}
