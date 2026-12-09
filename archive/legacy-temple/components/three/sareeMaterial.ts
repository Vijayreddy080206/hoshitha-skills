import * as THREE from "three";
import type { SareeLook } from "@/lib/catalog";

/**
 * The procedural saree.
 * A single shader that weaves body, borders, pallu and zari, lights it like silk,
 * makes it hang and breathe, and can roll / unroll it like a scroll.
 * uv.x runs across the saree (borders at 0 and 1), uv.y runs along it (pallu at the bottom).
 */

const MOTIF: Record<SareeLook["motif"], number> = { plain: 0, temple: 1, buttas: 2, checks: 3, stripes: 4 };

const common = /* glsl */ `
  uniform float uTime;
  uniform float uUnroll;   // 0 rolled at the top, 1 fully open
  uniform float uWind;
  uniform float uHover;
  uniform float uCurve;    // how curvy the unroll front is
  uniform vec2 uPointer;
  uniform vec2 uSize;      // world width, height
`;

const vertex = /* glsl */ `
  ${common}
  varying vec2 vUv;
  varying vec3 vPosW;
  varying vec3 vNormalW;
  varying float vShade;

  vec3 deform(vec2 uv, out float shade) {
    vec3 p = vec3((uv.x - 0.5) * uSize.x, (uv.y - 0.5) * uSize.y, 0.0);
    float hang = 1.0 - uv.y;
    float w = uSize.x;

    // the unroll front travels from the top edge down past the bottom edge
    float R = w * 0.075;
    float front = mix(uSize.y * 0.5 + R * 0.2, -uSize.y * 0.5 - R * 6.0, uUnroll);
    // curvy front: the middle runs ahead, the borders follow
    front -= sin(uv.x * 3.14159) * uCurve * w * 0.35 * (1.0 - uUnroll) * smoothstep(0.0, 0.15, uUnroll);

    float open = smoothstep(front - R * 0.5, front + R * 2.0, p.y); // 1 where already unrolled

    // folds and breathing (only where unrolled)
    float t = uTime;
    // vertical drape folds that deepen toward the hem, plus a slow breathing sway
    float pleat = sin(uv.x * 15.0 + sin(uv.y * 2.4 + t * 0.5) * 1.1);
    float folds = pleat * 0.022 * (0.45 + hang);
    folds += sin(uv.x * 5.0 - t * 0.6 + uv.y * 1.8) * 0.045 * (0.25 + hang);
    folds += sin(uv.y * 3.6 - t * 1.1 + uv.x * 2.0) * 0.05 * hang * uWind;
    float d = distance(uv * vec2(1.0, uSize.y / uSize.x), uPointer * vec2(1.0, uSize.y / uSize.x));
    folds += sin(d * 38.0 - t * 6.0) * exp(-d * 7.0) * 0.014 * uHover;
    // the freshly released cloth settles with a little wave behind the front
    float settle = (p.y - front);
    folds += sin(settle / w * 9.0) * exp(-max(settle, 0.0) / w * 2.2) * 0.06 * step(0.0, settle) * (1.0 - smoothstep(0.85, 1.0, uUnroll));
    p.z += folds * w * open;

    // wrap the not-yet-open part around a tightening spiral
    shade = 1.0;
    if (p.y < front) {
      float dist = front - p.y;
      float r = max(R * 0.35, R - dist * 0.012);
      float a = dist / r;
      p.y = front - r * sin(a);
      p.z = r * (1.0 - cos(a)) + dist * 0.0009;
      shade = 0.55 + 0.45 * smoothstep(0.0, 3.14159, a) * (1.0 - smoothstep(6.28, 12.0, a));
      shade = mix(1.0, shade, clamp(a / 1.5, 0.0, 1.0));
    }
    return p;
  }

  void main() {
    vUv = uv;
    float shade;
    vec3 p = deform(uv, shade);
    float s1, s2;
    vec2 e = vec2(1.0 / 160.0, 1.0 / 260.0);
    vec3 px = deform(uv + vec2(e.x, 0.0), s1);
    vec3 py = deform(uv + vec2(0.0, e.y), s2);
    vec3 n = normalize(cross(px - p, py - p));
    vShade = shade;
    vec4 wp = modelMatrix * vec4(p, 1.0);
    vPosW = wp.xyz;
    vNormalW = normalize(mat3(modelMatrix) * n);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const fragment = /* glsl */ `
  ${common}
  uniform vec3 uBody;
  uniform vec3 uBody2;
  uniform vec3 uBorder;
  uniform vec3 uPallu;
  uniform vec3 uZari;
  uniform vec3 uLight;
  uniform float uMotif;
  uniform float uBorderW;
  uniform float uPalluStart;
  uniform float uOpacity;
  varying vec2 vUv;
  varying vec3 vPosW;
  varying vec3 vNormalW;
  varying float vShade;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float sat(float x) { return clamp(x, 0.0, 1.0); }
  float aa(float d, float w) { return 1.0 - smoothstep(-w, w, d); }

  // teardrop mango (paisley) at cell space c in [-0.5,0.5]
  float mango(vec2 c) {
    c.y += 0.08;
    float body = length(c * vec2(1.0, 1.15)) - 0.26;
    vec2 tc = c - vec2(0.16, 0.26);
    float tail = length(tc * vec2(1.6, 1.0)) - 0.12;
    float s = min(body, tail);
    float hole = length(c * vec2(1.0, 1.15)) - 0.1;
    return aa(s, 0.02) * (1.0 - 0.65 * aa(hole, 0.02));
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uSize.y / uSize.x;
    vec2 q = vec2(uv.x, uv.y * aspect);     // isotropic coords, width = 1
    float fw = fwidth(q.x) * 1.5;

    float edge = min(uv.x, 1.0 - uv.x);
    float bw = uBorderW;
    float inBorder = aa(edge - bw, fw);
    float palluY = uPalluStart * aspect;
    float inPallu = aa(q.y - palluY, fw);

    float zari = 0.0;

    // ---- body
    vec3 body = uBody;
    vec3 col = body;
    if (uMotif > 0.5 && uMotif < 1.5) {           // temple: sparse rudraksha dots
      vec2 g = q * 9.0; vec2 c = fract(g + vec2(0.5 * mod(floor(g.y), 2.0), 0.0)) - 0.5;
      zari = max(zari, aa(length(c) - 0.07, 0.02));
    } else if (uMotif > 1.5 && uMotif < 2.5) {    // buttas
      vec2 g = q * 7.0; vec2 c = fract(g + vec2(0.5 * mod(floor(g.y), 2.0), 0.0)) - 0.5;
      float r = length(c);
      float petals = 0.11 + 0.035 * cos(atan(c.y, c.x) * 6.0);
      zari = max(zari, aa(r - petals, 0.02));
    } else if (uMotif > 2.5 && uMotif < 3.5) {    // kattam checks
      vec2 g = fract(q * 5.0);
      float line = min(min(g.x, 1.0 - g.x), min(g.y, 1.0 - g.y));
      col = mix(col, mix(uBorder, col, 0.35), aa(line - 0.06, 0.01));
      zari = max(zari, aa(line - 0.012, 0.006));
    } else if (uMotif > 3.5) {                    // pinstripes
      float g = fract(q.x * 14.0);
      zari = max(zari, aa(min(g, 1.0 - g) - 0.03, 0.01) * 0.85);
    }

    // ---- borders (korvai: own colour, interlocked with temple teeth)
    float e = edge / bw;                       // 0 at outer edge, 1 where it meets the body
    vec3 bcol = uBorder;
    if (inBorder > 0.0) {
      float bz = 0.0;
      bz = max(bz, aa(abs(e - 0.1) - 0.035, 0.02));
      bz = max(bz, aa(abs(e - 0.42) - 0.05, 0.02));
      // repeating small diamonds in the band
      float per = bw * 1.4;
      float ty = fract(q.y / per) - 0.5;
      float dm = abs(ty) * 1.0 + abs(e - 0.26) * per / bw * 1.2;
      bz = max(bz, aa(dm - 0.16, 0.03));
      bz *= 0.95;
      col = mix(col, bcol, inBorder);
      zari = mix(zari, bz, inBorder);
    }
    // temple teeth pointing into the body
    {
      float per = max(bw * 0.9, 0.03);
      float ty = abs(fract(q.y / per) - 0.5) * 2.0;     // 0 at tooth centre
      float depth = bw * (uMotif > 0.5 && uMotif < 1.5 ? 0.5 : 0.3);
      float into = (edge - bw) / depth;                  // 0 at border line, 1 at tooth tip
      float stepped = uMotif > 0.5 && uMotif < 1.5 ? floor(ty * 4.0) / 4.0 : ty;  // stepped = gopuram
      float tooth = step(0.0, into) * aa(into - (1.0 - stepped), 0.04);
      col = mix(col, bcol, tooth);
      zari = max(zari, tooth * 0.35);
      zari = max(zari, aa(abs(edge - bw) - 0.004, 0.003));
    }

    // ---- pallu
    if (inPallu > 0.0) {
      vec3 pcol = uPallu;
      float pz = 0.0;
      float y = palluY - q.y;                      // distance into the pallu
      // bands
      float band = fract(y * 3.2);
      pz = max(pz, aa(abs(band - 0.08) - 0.03, 0.01));
      pz = max(pz, aa(abs(band - 0.18) - 0.008, 0.005));
      // mango row in each band
      vec2 cell = vec2(fract(uv.x * 7.0) - 0.5, (band - 0.58) / 0.3 * 0.5);
      float m = mango(cell) * step(0.33, band) * step(band, 0.85);
      pz = max(pz, m);
      // stripes near the end
      float tail = q.y;
      pz = max(pz, aa(abs(fract(tail * 40.0) - 0.5) - 0.18, 0.05) * aa(tail - 0.08, 0.01));
      col = mix(col, pcol, inPallu);
      zari = mix(zari, pz, inPallu);
      // temple teeth on the pallu boundary, pointing up into the body
      float per = 0.06;
      float tx = abs(fract(uv.x / per) - 0.5) * 2.0;
      float up = (q.y - palluY) / 0.05;
      float tooth = step(0.0, up) * aa(up - (1.0 - floor(tx * 4.0) / 4.0), 0.04) * (1.0 - inBorder);
      col = mix(col, pcol, tooth);
      zari = max(zari, tooth * 0.4);
    }

    // ---- lighting: silk
    vec3 N = normalize(vNormalW);
    if (!gl_FrontFacing) N = -N;
    vec3 V = normalize(cameraPosition - vPosW);
    vec3 L = normalize(vec3(-0.45, 0.65, 0.75));
    vec3 L2 = normalize(vec3(0.8, -0.2, 0.6));
    float ndl = sat(dot(N, L));
    float ndl2 = sat(dot(N, L2));
    float fres = pow(1.0 - sat(dot(N, V)), 2.0);
    vec3 H = normalize(L + V);
    float spec = pow(sat(dot(N, H)), 18.0);
    float sheen = pow(sat(dot(N, H)), 4.0) * 0.35;

    // shot silk: second colour shows at grazing angles
    col = mix(col, mix(col, uBody2, 0.85), fres * step(0.001, length(uBody2)) * (1.0 - inBorder) * (1.0 - inPallu));

    float ao = 0.72 + 0.28 * sat(dot(N, vec3(0.0, 0.0, 1.0)));
    vec3 lit = col * (0.22 + 0.8 * ndl + 0.22 * ndl2) * uLight * ao;
    lit += col * sheen * 1.4 + vec3(spec) * 0.18 * uLight;
    lit += mix(col, vec3(1.0), 0.3) * fres * 0.25;

    // ---- zari: metallic gold with glints
    vec3 gold = uZari;
    float gspec = pow(sat(dot(N, H)), 40.0);
    vec3 zcol = gold * (0.45 + 0.9 * ndl) * uLight + gold * gspec * 2.2 + gold * fres * 0.5;
    vec2 gcell = floor(q * 420.0);
    float g = hash(gcell);
    float tw = sat(sin(uTime * (1.5 + g * 3.0) + g * 40.0 + dot(V, vec3(9.0, 7.0, 3.0)) * 3.0));
    zcol += gold * step(0.985, g) * pow(tw, 8.0) * 2.4;
    lit = mix(lit, zcol, sat(zari));

    // back side of the cloth is muted, inner roll layers are shadowed
    if (!gl_FrontFacing) lit *= 0.55;
    lit *= vShade;

    gl_FragColor = vec4(lit, uOpacity);
    #include <colorspace_fragment>
  }
`;

export type SareeUniforms = {
  uTime: { value: number };
  uUnroll: { value: number };
  uWind: { value: number };
  uHover: { value: number };
  uCurve: { value: number };
  uPointer: { value: THREE.Vector2 };
  uSize: { value: THREE.Vector2 };
  uBody: { value: THREE.Color };
  uBody2: { value: THREE.Color };
  uBorder: { value: THREE.Color };
  uPallu: { value: THREE.Color };
  uZari: { value: THREE.Color };
  uLight: { value: THREE.Color };
  uMotif: { value: number };
  uBorderW: { value: number };
  uPalluStart: { value: number };
  uOpacity: { value: number };
};

export function createSareeMaterial(look: SareeLook, size: [number, number], opts?: { light?: string; palluStart?: number }) {
  const uniforms: SareeUniforms = {
    uTime: { value: 0 },
    uUnroll: { value: 1 },
    uWind: { value: 0.6 },
    uHover: { value: 0 },
    uCurve: { value: 1 },
    uPointer: { value: new THREE.Vector2(0.5, 0.5) },
    uSize: { value: new THREE.Vector2(size[0], size[1]) },
    uBody: { value: new THREE.Color(look.body) },
    uBody2: { value: look.body2 ? new THREE.Color(look.body2) : new THREE.Color(0, 0, 0) },
    uBorder: { value: new THREE.Color(look.border) },
    uPallu: { value: new THREE.Color(look.pallu) },
    uZari: { value: new THREE.Color(look.zari) },
    uLight: { value: new THREE.Color(opts?.light ?? "#fff4e2") },
    uMotif: { value: MOTIF[look.motif] },
    uBorderW: { value: look.borderWidth },
    uPalluStart: { value: opts?.palluStart ?? 0.3 },
    uOpacity: { value: 1 },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: vertex,
    fragmentShader: fragment,
    side: THREE.DoubleSide,
    transparent: true,
    toneMapped: false,
  });
  return mat as THREE.ShaderMaterial & { uniforms: SareeUniforms };
}

export function applyLook(mat: THREE.ShaderMaterial & { uniforms: SareeUniforms }, look: SareeLook) {
  const u = mat.uniforms;
  u.uBody.value.set(look.body);
  if (look.body2) u.uBody2.value.set(look.body2);
  else u.uBody2.value.setRGB(0, 0, 0);
  u.uBorder.value.set(look.border);
  u.uPallu.value.set(look.pallu);
  u.uZari.value.set(look.zari);
  u.uMotif.value = MOTIF[look.motif];
  u.uBorderW.value = look.borderWidth;
}
