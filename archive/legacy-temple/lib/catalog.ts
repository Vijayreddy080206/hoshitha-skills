/**
 * Placeholder catalogue for the build phase.
 * Every saree carries a procedural "look" so the 3D loom can weave it
 * until real photographs replace it (product.images).
 * In phase 2 this file is replaced by the Medusa commerce API.
 */

export type WeaveId = "kanchipuram" | "dharmavaram" | "mysore" | "everyday";
export type Occasion = "wedding" | "pongal" | "onam" | "diwali" | "daily" | "office";
export type Motif = "temple" | "buttas" | "checks" | "plain" | "stripes";

export type SareeLook = {
  body: string;
  body2?: string; // second colour for "shot" silk (changes with the light)
  border: string;
  pallu: string;
  zari: string;
  motif: Motif;
  borderWidth: number; // fraction of the saree width
};

export type Weave = {
  id: WeaveId;
  name: string;
  native: string;
  region: string;
  title: string;
  tagline: string;
  story: string[];
  signature: { label: string; text: string }[];
  care: string;
  theme: { bg: string; bg2: string; accent: string; text: string; muted: string };
};

export type Product = {
  slug: string;
  name: string;
  weave: WeaveId;
  price: number;
  compareAt?: number;
  colour: string;
  fabric: string;
  length: string;
  occasions: Occasion[];
  blurb: string;
  look: SareeLook;
  images: string[];
  stock: number;
};

export const WEAVES: Weave[] = [
  {
    id: "kanchipuram",
    name: "Kanchipuram",
    native: "காஞ்சிபுரம்",
    region: "Tamil Nadu",
    title: "The Temple Weave",
    tagline: "Silk woven in the city of a thousand temples",
    story: [
      "Kanchipuram, the temple town of Tamil Nadu, has woven silk for centuries. Its sarees are heavy mulberry silk, woven with zari of silver dipped in gold.",
      "Its signature is the korvai: body and border are woven in contrasting colours and interlocked by hand, thread by thread, so the join holds for a lifetime.",
    ],
    signature: [
      { label: "Technique", text: "Korvai — hand-interlocked border" },
      { label: "Motifs", text: "Temple towers, mango, peacock, rudraksha, kattam checks" },
      { label: "Weight", text: "Rich and heavy, built to be handed down" },
    ],
    care: "Dry clean only. Store folded in a muslin cloth and refold every few months so the zari does not crease.",
    theme: { bg: "#3a0a12", bg2: "#6b1420", accent: "#e0a526", text: "#f8ead0", muted: "#d9b98f" },
  },
  {
    id: "dharmavaram",
    name: "Dharmavaram",
    native: "ధర్మవరం",
    region: "Andhra Pradesh",
    title: "The Painted Pillar",
    tagline: "Broad borders from the land of Lepakshi",
    story: [
      "Dharmavaram in Andhra Pradesh is known for silk with broad contrasting borders and richly brocaded pallus — a favourite bridal weave of the Rayalaseema region.",
      "A short drive away stands Lepakshi's Veerabhadra temple, built in the Vijayanagara era, with painted ceilings and a pillar that does not quite touch the ground.",
    ],
    signature: [
      { label: "Borders", text: "Broad, bold, often in a contrasting colour" },
      { label: "Body", text: "Shot silk that turns two colours in the light" },
      { label: "Pallu", text: "Densely brocaded with gold zari" },
    ],
    care: "Dry clean only. Air it out in shade after wearing; keep away from direct sunlight to protect the colours.",
    theme: { bg: "#5c2412", bg2: "#a8492a", accent: "#f0c35a", text: "#fbeedd", muted: "#e8c39c" },
  },
  {
    id: "mysore",
    name: "Mysore Silk",
    native: "ಮೈಸೂರು",
    region: "Karnataka",
    title: "The Palace of Light",
    tagline: "Royal crepe silk, soft as water",
    story: [
      "In 1912 the Maharaja of Mysore set up a royal silk weaving factory, and Mysore silk became a royal standard: pure crepe silk with a fine gold zari border.",
      "Light and lustrous, it drapes close to the body and is easy to wear all day — the way the palace glows when Dasara lights it up, bulb by bulb.",
    ],
    signature: [
      { label: "Fabric", text: "Pure crepe silk, light and fluid" },
      { label: "Zari", text: "Slim, fine gold borders" },
      { label: "Wear", text: "Comfortable from morning to evening" },
    ],
    care: "Dry clean only. Iron on low heat with a cloth in between; hang on a padded hanger.",
    theme: { bg: "#070a24", bg2: "#14195a", accent: "#ffd27a", text: "#eef0ff", muted: "#b7bce8" },
  },
  {
    id: "everyday",
    name: "Everyday Weaves",
    native: "నిత్యం",
    region: "Across the South",
    title: "The Sunlit Loom",
    tagline: "Mangalagiri, Chettinad and kasavu for every day",
    story: [
      "Not every saree waits for a festival. Mangalagiri cotton from Andhra, Chettinad checks from Tamil Nadu and Kerala's kasavu with its band of gold are made for the life between celebrations.",
      "Breathable, honest handloom cotton that softens with every wash.",
    ],
    signature: [
      { label: "Fabric", text: "Handloom cotton, breathable" },
      { label: "Look", text: "Checks, stripes and clean zari bands" },
      { label: "Wear", text: "Office, home, temple visits" },
    ],
    care: "Gentle hand wash in cold water the first few times, then machine wash on delicate. Starch for a crisp drape.",
    theme: { bg: "#f4ead6", bg2: "#e9d3a8", accent: "#a8492a", text: "#2b1a0d", muted: "#6d5339" },
  },
];

export const PRODUCTS: Product[] = [
  {
    slug: "gopuram-mustard-pattu",
    name: "Gopuram Mustard Pattu",
    weave: "kanchipuram",
    price: 28900,
    compareAt: 31500,
    colour: "Mustard gold with rani pink korvai border",
    fabric: "Pure mulberry silk, gold zari",
    length: "6.3 m with blouse piece",
    occasions: ["wedding", "pongal", "diwali"],
    blurb: "Sunlit mustard silk held by a rani pink korvai border — the colour of temple lamps at dusk.",
    look: { body: "#d79a1e", border: "#c2185b", pallu: "#c2185b", zari: "#f6d67e", motif: "temple", borderWidth: 0.13 },
    images: ["/media/img/p-gopuram-mustard-pattu.jpg", "/media/img/f-zari-orange.jpg"],
    stock: 4,
  },
  {
    slug: "meenakshi-violet-korvai",
    name: "Meenakshi Violet Korvai",
    weave: "kanchipuram",
    price: 42500,
    compareAt: 46000,
    colour: "Royal violet with kumkum-orange border",
    fabric: "Pure mulberry silk, heavy gold zari",
    length: "6.3 m with blouse piece",
    occasions: ["wedding", "diwali"],
    blurb: "A bridal Kanchipuram in royal violet, its kumkum border interlocked by hand in the korvai way.",
    look: { body: "#3b1a6b", border: "#d9461b", pallu: "#d9461b", zari: "#f1cd78", motif: "temple", borderWidth: 0.16 },
    images: ["/media/img/p-meenakshi-violet-korvai.jpg", "/media/img/f-zari-purple.jpg"],
    stock: 2,
  },
  {
    slug: "mayil-peacock-pattu",
    name: "Mayil Peacock Pattu",
    weave: "kanchipuram",
    price: 18750,
    colour: "Peacock teal with rose-pink border",
    fabric: "Pure silk, gold zari",
    length: "6.3 m with blouse piece",
    occasions: ["pongal", "diwali", "wedding"],
    blurb: "Peacock teal silk scattered with zari buttas, finished in a soft rose border.",
    look: { body: "#0d6b6b", border: "#d36b8a", pallu: "#d36b8a", zari: "#eac56f", motif: "buttas", borderWidth: 0.1 },
    images: ["/media/img/p-mayil-peacock-pattu.jpg", "/media/img/f-zari-purple.jpg"],
    stock: 5,
  },
  {
    slug: "lepakshi-rani-brocade",
    name: "Lepakshi Rani Brocade",
    weave: "dharmavaram",
    price: 24600,
    colour: "Rani magenta with green-gold border",
    fabric: "Pure silk, gold zari brocade",
    length: "6.2 m with blouse piece",
    occasions: ["wedding", "diwali"],
    blurb: "Rani magenta silk with a broad green-and-gold border and a brocade pallu — made for the muhurtham.",
    look: { body: "#a3155a", border: "#2f6b2a", pallu: "#2f6b2a", zari: "#f3cf77", motif: "buttas", borderWidth: 0.18 },
    images: ["/media/img/p-lepakshi-rani-brocade.jpg", "/media/img/f-zari-orange.jpg"],
    stock: 3,
  },
  {
    slug: "rayala-sky-shot-silk",
    name: "Rayala Sky Shot Silk",
    weave: "dharmavaram",
    price: 15400,
    colour: "Sky blue and lime shot silk, gold pallu",
    fabric: "Pure silk, gold zari",
    length: "6.2 m with blouse piece",
    occasions: ["pongal", "diwali"],
    blurb: "A two-tone shot silk that turns from sky blue to lime as you move, with a gold-woven pallu.",
    look: { body: "#6fb7d6", body2: "#c8d86a", border: "#d9b44a", pallu: "#d9b44a", zari: "#eecb76", motif: "plain", borderWidth: 0.17 },
    images: ["/media/img/p-rayala-sky-shot-silk.jpg", "/media/img/f-zari-purple.jpg"],
    stock: 6,
  },
  {
    slug: "veerabhadra-ruby-bridal",
    name: "Veerabhadra Ruby Bridal",
    weave: "dharmavaram",
    price: 49000,
    colour: "Ruby red with gold brocade",
    fabric: "Pure silk, heavy gold zari",
    length: "6.3 m with blouse piece",
    occasions: ["wedding"],
    blurb: "Our grandest bridal Dharmavaram — ruby silk woven thick with gold.",
    look: { body: "#9a0c1c", border: "#d9a441", pallu: "#d9a441", zari: "#ffe39a", motif: "buttas", borderWidth: 0.2 },
    images: ["/media/img/p-veerabhadra-ruby-bridal.jpg", "/media/img/f-zari-orange.jpg"],
    stock: 1,
  },
  {
    slug: "chamundi-royal-blue",
    name: "Chamundi Royal Blue Crepe",
    weave: "mysore",
    price: 12800,
    colour: "Royal blue with silver-gold motifs",
    fabric: "Pure crepe silk, zari",
    length: "6.3 m with blouse piece",
    occasions: ["office", "diwali"],
    blurb: "Fluid royal blue crepe with fine zari motifs — elegant enough for a puja, light enough for a long day.",
    look: { body: "#1e3aa8", border: "#1e3aa8", pallu: "#1e3aa8", zari: "#f1d184", motif: "buttas", borderWidth: 0.05 },
    images: ["/media/img/p-chamundi-royal-blue.jpg", "/media/img/f-zari-purple.jpg"],
    stock: 7,
  },
  {
    slug: "dasara-rani-pink",
    name: "Dasara Rani Pink",
    weave: "mysore",
    price: 14200,
    colour: "Rani pink, gold border",
    fabric: "Pure crepe silk, gold zari",
    length: "6.3 m with blouse piece",
    occasions: ["diwali", "wedding"],
    blurb: "Rani pink crepe, lit with a gold border — made for festival evenings.",
    look: { body: "#d23b7a", border: "#d23b7a", pallu: "#d23b7a", zari: "#f6d98d", motif: "stripes", borderWidth: 0.06 },
    images: ["/media/img/p-dasara-rani-pink.jpg", "/media/img/f-zari-orange.jpg"],
    stock: 5,
  },
  {
    slug: "ambavilas-lavender",
    name: "Ambavilas Lavender Crepe",
    weave: "mysore",
    price: 10900,
    colour: "Lavender with silver zari",
    fabric: "Pure crepe silk, silver zari",
    length: "6.3 m with blouse piece",
    occasions: ["office", "wedding"],
    blurb: "A quiet lavender crepe with silver zari — royal, light and easy to wear.",
    look: { body: "#b9a3d9", border: "#b9a3d9", pallu: "#b9a3d9", zari: "#e8e2f0", motif: "plain", borderWidth: 0.05 },
    images: ["/media/img/p-ambavilas-lavender.jpg", "/media/img/f-zari-purple.jpg"],
    stock: 8,
  },
  {
    slug: "kasavu-onam-gold",
    name: "Kasavu Onam Gold",
    weave: "everyday",
    price: 2450,
    colour: "Ivory with gold kasavu",
    fabric: "Handloom cotton, gold kasavu",
    length: "6.2 m with blouse piece",
    occasions: ["onam", "daily"],
    blurb: "Kerala's ivory kasavu with a band of gold — for Onam mornings and temple visits.",
    look: { body: "#efe6cf", border: "#d9ad4f", pallu: "#d9ad4f", zari: "#f1cf7c", motif: "plain", borderWidth: 0.09 },
    images: ["/media/img/p-kasavu-onam-gold.jpg"],
    stock: 10,
  },
  {
    slug: "mangalagiri-ivory",
    name: "Mangalagiri Ivory Cotton",
    weave: "everyday",
    price: 1850,
    colour: "Ivory with fine woven border",
    fabric: "Handloom cotton",
    length: "6.2 m with blouse piece",
    occasions: ["daily", "office"],
    blurb: "Crisp Mangalagiri cotton in ivory with a fine nizam border — breathable all day.",
    look: { body: "#efeae0", border: "#3b3b3b", pallu: "#3b3b3b", zari: "#d8b166", motif: "stripes", borderWidth: 0.06 },
    images: ["/media/img/p-mangalagiri-ivory.jpg"],
    stock: 12,
  },
  {
    slug: "chettinad-indigo",
    name: "Chettinad Indigo Kattam",
    weave: "everyday",
    price: 1290,
    colour: "Indigo and violet handloom",
    fabric: "Handloom cotton",
    length: "5.5 m",
    occasions: ["daily"],
    blurb: "Deep indigo Chettinad cotton — the house saree of Karaikudi, made for every day.",
    look: { body: "#2b2f7a", border: "#1b1410", pallu: "#1b1410", zari: "#e3b45a", motif: "checks", borderWidth: 0.08 },
    images: ["/media/img/p-chettinad-indigo.jpg"],
    stock: 15,
  },
  {
    slug: "sunlit-turmeric-cotton",
    name: "Sunlit Turmeric Cotton",
    weave: "everyday",
    price: 690,
    colour: "Turmeric with soft border",
    fabric: "Handloom cotton",
    length: "5.5 m",
    occasions: ["daily", "pongal"],
    blurb: "A bright turmeric cotton — everyday joy.",
    look: { body: "#e1a91f", border: "#a3142a", pallu: "#a3142a", zari: "#e8bd62", motif: "stripes", borderWidth: 0.05 },
    images: ["/media/img/p-sunlit-turmeric.jpg"],
    stock: 20,
  },
];

export const weaveById = (id: WeaveId) => WEAVES.find((w) => w.id === id)!;
export const productBySlug = (slug: string) => PRODUCTS.find((p) => p.slug === slug);
export const productsByWeave = (id: WeaveId) => PRODUCTS.filter((p) => p.weave === id);

export const inr = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
