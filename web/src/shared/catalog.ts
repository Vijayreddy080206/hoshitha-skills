/**
 * The catalogue. Two kinds of piece share one shape (`Product`):
 *  - the sixteen launch pieces below, written here with their generated photos (P1–P16);
 *  - pieces added in the back office (Products → Add a new piece), stored in the database
 *    with uploaded photos (backend/services/products.ts) and merged in by the storefront.
 * Price, stock and "on sale" for every piece live in the database and are set in the back office.
 */
import type { AssetId } from "@/shared/assets";
export type { AssetId };

export type CategoryId = "silk" | "daily" | "lehenga";
export type WeaveId = "kanchipuram" | "dharmavaram" | "mysore";
export type Occasion = "bridal" | "festive" | "reception" | "everyday" | "office";
export type ColourFamily = "emerald" | "ruby" | "gold" | "blue" | "pink" | "ivory" | "saffron" | "maroon";

export type Category = {
  id: CategoryId;
  name: string;
  plural: string;
  line: string;
  /** the film behind its column in the category section */
  film: AssetId;
};

export const CATEGORIES: Category[] = [
  { id: "silk", name: "Silk Sarees", plural: "Silk Sarees", line: "Heirloom silks from Kanchipuram, Dharmavaram and Mysore, woven with real zari.", film: "K1" },
  { id: "daily", name: "Daily Wear", plural: "Daily Wear", line: "Soft handloom cottons and light silks for the days between celebrations.", film: "K2" },
  { id: "lehenga", name: "Lehengas", plural: "Lehengas", line: "Bridal and festive lehengas embroidered by hand, fit for a palace.", film: "K3" },
];

/** each house has a room of its own colour (see .hb-room-* in globals.css) */
export type Room = "emerald" | "maroon" | "indigo" | "umber";
export const ROOM: Record<CategoryId, Room> = { silk: "emerald", lehenga: "maroon", daily: "indigo" };

export const WEAVES: { id: WeaveId; name: string; region: string; line: string }[] = [
  { id: "kanchipuram", name: "Kanchipuram", region: "Tamil Nadu", line: "Heavy mulberry silk with contrasting borders interlocked by hand." },
  { id: "dharmavaram", name: "Dharmavaram", region: "Andhra Pradesh", line: "Broad borders and richly brocaded pallus, often in two-tone shot silk." },
  { id: "mysore", name: "Mysore", region: "Karnataka", line: "Light, fluid crepe silk with fine pure-gold zari." },
];

export const OCCASIONS: { id: Occasion; label: string }[] = [
  { id: "bridal", label: "Bridal" },
  { id: "festive", label: "Festive" },
  { id: "reception", label: "Reception" },
  { id: "office", label: "Work & poojas" },
  { id: "everyday", label: "Everyday" },
];

export const COLOURS: { id: ColourFamily; name: string; hex: string }[] = [
  { id: "emerald", name: "Emerald", hex: "#0c5a3c" },
  { id: "ruby", name: "Ruby", hex: "#9b1b2a" },
  { id: "maroon", name: "Maroon", hex: "#4a0e1c" },
  { id: "gold", name: "Gold", hex: "#c9a45c" },
  { id: "saffron", name: "Saffron", hex: "#e08a1e" },
  { id: "pink", name: "Pink", hex: "#d9718f" },
  { id: "blue", name: "Blue", hex: "#1d3f7a" },
  { id: "ivory", name: "Ivory", hex: "#efe6d2" },
];

/** an uploaded photograph: the full picture and a small one for tiles and lists */
export type Photo = { src: string; thumb: string; w: number; h: number };

export type Product = {
  slug: string;
  name: string;
  category: CategoryId;
  weave?: WeaveId;
  price: number;
  colour: string;
  colourFamily: ColourFamily;
  occasions: Occasion[];
  /** the edit on the home page this piece appears in */
  featured?: boolean;
  blurb: string;
  details: string[];
  /** a launch piece's generated photo */
  image?: AssetId;
  /** an added piece's uploaded photos, the first one leading */
  photos?: Photo[];
  sizes?: string[];
  stock: number;
  /** added in the back office (not one of the launch pieces) */
  added?: boolean;
  /** a launch piece whose words or photos staff changed in the back office */
  edited?: boolean;
  /** switched off or deleted: kept for old orders, never shown in the shop */
  hidden?: boolean;
};

const SILK_CARE = "Dry clean only. Store folded in muslin, away from damp, and refold every few months so the zari never creases in one place.";
const COTTON_CARE = "Gentle hand wash in cold water the first few times, dry in shade, and iron on medium heat.";
const LEHENGA_CARE = "Dry clean only. Store flat or hung in a breathable garment bag; keep embroidery away from perfume and damp.";
export const CARE: Record<CategoryId, string> = { silk: SILK_CARE, daily: COTTON_CARE, lehenga: LEHENGA_CARE };

export const LEHENGA_SIZES = ["XS", "S", "M", "L", "XL", "Made to measure"];

export const PRODUCTS: Product[] = [
  // ── Silk sarees ─────────────────────────────────────────────
  {
    slug: "rajmahal-emerald",
    name: "Rajmahal Emerald",
    category: "silk",
    weave: "kanchipuram",
    price: 38500,
    colour: "Deep emerald with an antique-gold zari border",
    colourFamily: "emerald",
    occasions: ["bridal", "festive", "reception"],
    featured: true,
    blurb: "Deep emerald Kanchipuram silk with a broad antique-gold border, gold mango motifs and a grand pallu of peacocks.",
    details: ["Pure mulberry silk", "Real zari border and pallu", "6.3 m including blouse piece", "Kanchipuram, Tamil Nadu"],
    image: "P1",
    stock: 1,
  },
  {
    slug: "durbar-ruby",
    name: "Durbar Ruby",
    category: "silk",
    weave: "kanchipuram",
    price: 42000,
    colour: "Ruby red with a bottle-green and gold border",
    colourFamily: "ruby",
    occasions: ["bridal", "reception"],
    featured: true,
    blurb: "Ruby Kanchipuram silk held by a contrasting bottle-green border and a rich gold pallu of royal elephants.",
    details: ["Pure mulberry silk", "Contrast border, interlocked by hand", "6.3 m including blouse piece", "Kanchipuram, Tamil Nadu"],
    image: "P2",
    stock: 2,
  },
  {
    slug: "maharani-gold",
    name: "Maharani Gold",
    category: "silk",
    weave: "dharmavaram",
    price: 27800,
    colour: "Gold tissue with a deep maroon brocade border",
    colourFamily: "gold",
    occasions: ["bridal", "festive"],
    featured: true,
    blurb: "A shimmering gold tissue body framed by a very broad maroon border and a heavily brocaded paisley pallu.",
    details: ["Silk with gold tissue", "Broad brocade border", "6.3 m including blouse piece", "Dharmavaram, Andhra Pradesh"],
    image: "P3",
    stock: 2,
  },
  {
    slug: "royal-neelam",
    name: "Royal Neelam",
    category: "silk",
    weave: "mysore",
    price: 14900,
    colour: "Sapphire blue with a slim pure-gold border",
    colourFamily: "blue",
    occasions: ["festive", "office", "reception"],
    featured: true,
    blurb: "Light, fluid Mysore crepe silk in deep sapphire, finished with a slim border of pure-gold zari.",
    details: ["Pure crepe silk", "Pure-gold zari border", "6.3 m including blouse piece", "Mysore, Karnataka"],
    image: "P4",
    stock: 3,
  },
  {
    slug: "rani-pink-durbar",
    name: "Rani Pink Durbar",
    category: "silk",
    weave: "dharmavaram",
    price: 24500,
    colour: "Rani pink and orange shot silk, gold border",
    colourFamily: "pink",
    occasions: ["festive", "bridal"],
    featured: true,
    blurb: "Shot silk that turns from rani pink to orange as it moves, with a broad gold border and a pallu of parrots and vines.",
    details: ["Two-tone shot silk", "Brocaded gold pallu", "6.3 m including blouse piece", "Dharmavaram, Andhra Pradesh"],
    image: "P5",
    stock: 2,
  },
  {
    slug: "ivory-palace",
    name: "Ivory Palace",
    category: "silk",
    weave: "kanchipuram",
    price: 31000,
    colour: "Ivory with gold checks and a red-gold border",
    colourFamily: "ivory",
    occasions: ["festive", "reception", "office"],
    featured: true,
    blurb: "Soft ivory Kanchipuram silk with fine gold checks, a contrasting red and gold border and a pallu of swans.",
    details: ["Pure mulberry silk", "Real zari checks and border", "6.3 m including blouse piece", "Kanchipuram, Tamil Nadu"],
    image: "P6",
    stock: 1,
  },

  // ── Lehengas ────────────────────────────────────────────────
  {
    slug: "sheesh-mahal-maroon",
    name: "Sheesh Mahal Maroon",
    category: "lehenga",
    price: 48500,
    colour: "Deep maroon velvet with antique-gold zardozi",
    colourFamily: "maroon",
    occasions: ["bridal", "reception"],
    featured: true,
    blurb: "Bridal maroon velvet covered in antique-gold zardozi and small mirrors, with a scalloped gold hem.",
    details: ["Velvet lehenga, embroidered blouse and dupatta", "Hand zardozi with mirror work", "Can-can lining for flare", "Made to order in 3–4 weeks"],
    image: "P7",
    sizes: LEHENGA_SIZES,
    stock: 1,
  },
  {
    slug: "gulabi-bagh-blush",
    name: "Gulabi Bagh Blush",
    category: "lehenga",
    price: 36000,
    colour: "Blush pink with ivory and pale-gold florals",
    colourFamily: "pink",
    occasions: ["bridal", "reception", "festive"],
    featured: true,
    blurb: "Soft blush raw silk with ivory and pale-gold floral threadwork, tiny pearls and an organza dupatta.",
    details: ["Raw silk lehenga, blouse and organza dupatta", "Threadwork with pearls", "Made to order in 3–4 weeks"],
    image: "P8",
    sizes: LEHENGA_SIZES,
    stock: 2,
  },
  {
    slug: "jharokha-emerald",
    name: "Jharokha Emerald",
    category: "lehenga",
    price: 29500,
    colour: "Emerald raw silk with gold gota-patti",
    colourFamily: "emerald",
    occasions: ["festive", "reception"],
    featured: true,
    blurb: "Deep emerald raw silk with wide gold gota-patti borders and gold floral bootis across the skirt.",
    details: ["Raw silk lehenga, blouse and dupatta", "Gota-patti borders", "Made to order in 3–4 weeks"],
    image: "P9",
    sizes: LEHENGA_SIZES,
    stock: 2,
  },
  {
    slug: "kesar-darwaza",
    name: "Kesar Darwaza",
    category: "lehenga",
    price: 26800,
    colour: "Saffron silk with gold zari and a magenta hem",
    colourFamily: "saffron",
    occasions: ["festive"],
    featured: true,
    blurb: "A festive saffron-marigold silk lehenga with rich gold zari panels and a deep magenta border.",
    details: ["Silk lehenga, blouse and dupatta", "Zari panels", "Made to order in 3–4 weeks"],
    image: "P10",
    sizes: LEHENGA_SIZES,
    stock: 3,
  },
  {
    slug: "chandni-ivory",
    name: "Chandni Ivory",
    category: "lehenga",
    price: 44000,
    colour: "Ivory with silver threadwork and pearls",
    colourFamily: "ivory",
    occasions: ["reception", "bridal"],
    featured: true,
    blurb: "Moonlit ivory with fine silver threadwork, crystals and pearls, and a net dupatta with a silver scalloped edge.",
    details: ["Lehenga, blouse and net dupatta", "Silver threadwork, crystals and pearls", "Made to order in 3–4 weeks"],
    image: "P11",
    sizes: LEHENGA_SIZES,
    stock: 1,
  },
  {
    slug: "raat-rani-navy",
    name: "Raat Rani Navy",
    category: "lehenga",
    price: 39500,
    colour: "Midnight navy velvet with antique-gold zardozi",
    colourFamily: "blue",
    occasions: ["reception", "festive"],
    featured: true,
    blurb: "Midnight-navy velvet with antique-gold zardozi of night-blooming flowers rising from the hem.",
    details: ["Velvet lehenga, blouse and dupatta", "Hand zardozi", "Made to order in 3–4 weeks"],
    image: "P12",
    sizes: LEHENGA_SIZES,
    stock: 2,
  },

  // ── Daily wear ──────────────────────────────────────────────
  {
    slug: "morning-mangalagiri",
    name: "Morning Mangalagiri",
    category: "daily",
    price: 2450,
    colour: "Ivory cotton with a slim gold border",
    colourFamily: "ivory",
    occasions: ["everyday", "office"],
    blurb: "Crisp, breathable ivory handloom cotton with a slim gold zari border.",
    details: ["Handloom cotton", "6.2 m including blouse piece"],
    image: "P13",
    stock: 6,
  },
  {
    slug: "indigo-kattam",
    name: "Indigo Kattam",
    category: "daily",
    price: 1690,
    colour: "Indigo with ivory and rust checks",
    colourFamily: "blue",
    occasions: ["everyday", "office"],
    blurb: "Deep indigo handloom cotton with bold ivory and rust checks and a plain rust border.",
    details: ["Handloom cotton", "6.2 m including blouse piece"],
    image: "P14",
    stock: 5,
  },
  {
    slug: "kesari-cotton",
    name: "Kesari Cotton",
    category: "daily",
    price: 1290,
    colour: "Saffron with a maroon and gold border",
    colourFamily: "saffron",
    occasions: ["everyday", "festive"],
    blurb: "Soft saffron handloom cotton with a thin maroon and gold border and small woven dots on the pallu.",
    details: ["Handloom cotton", "6.2 m including blouse piece"],
    image: "P15",
    stock: 8,
  },
  {
    slug: "pista-chanderi",
    name: "Pista Chanderi",
    category: "daily",
    price: 3450,
    colour: "Pistachio with silver buttis",
    colourFamily: "emerald",
    occasions: ["office", "everyday", "festive"],
    blurb: "Sheer, light silk-cotton in soft pistachio with small silver buttis and a fine silver border.",
    details: ["Silk-cotton", "6.2 m including blouse piece"],
    image: "P16",
    stock: 4,
  },
];

export const productBySlug = (slug: string) => PRODUCTS.find((p) => p.slug === slug);
export const categoryById = (id: CategoryId) => CATEGORIES.find((c) => c.id === id)!;
export const weaveById = (id: WeaveId) => WEAVES.find((w) => w.id === id)!;
export const featured = (c: CategoryId) => PRODUCTS.filter((p) => p.category === c && p.featured);
export const isSaree = (p: Product) => p.category !== "lehenga";
export const inr = (n: number) => "₹" + n.toLocaleString("en-IN");
/** "Kanchipuram silk" / "Lehenga" / "Daily wear" — the small line under a name */
export const kindLine = (p: Product) => (p.weave ? `${weaveById(p.weave).name} silk` : categoryById(p.category).name.replace(/s$/, ""));
