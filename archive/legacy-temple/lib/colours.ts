/**
 * In South India a colour is never just a colour. Shared by the colour section
 * on the home page and the colour filter in the collection.
 */
export const COLOURS = [
  {
    id: "kumkum",
    name: "Kumkum Red",
    native: "குங்குமம்",
    hex: "#a3142a",
    meaning: "The colour of kumkum and the married woman — worn for the muhurtham and every new beginning.",
    slugs: ["veerabhadra-ruby-bridal", "meenakshi-violet-korvai", "dasara-rani-pink", "lepakshi-rani-brocade"],
  },
  {
    id: "turmeric",
    name: "Turmeric Gold",
    native: "மஞ்சள்",
    hex: "#e0a526",
    meaning: "Auspicious and prosperous — the colour of turmeric, of Pongal mornings and blessings.",
    slugs: ["gopuram-mustard-pattu", "sunlit-turmeric-cotton", "kasavu-onam-gold"],
  },
  {
    id: "emerald",
    name: "Emerald Green",
    native: "பச்சை",
    hex: "#0f6a3e",
    meaning: "Growth, harmony and new life — a bride's colour of fertility and good fortune.",
    slugs: ["rayala-sky-shot-silk", "mayil-peacock-pattu", "lepakshi-rani-brocade"],
  },
  {
    id: "mayil",
    name: "Mayil Blue",
    native: "மயில்",
    hex: "#0f4f8a",
    meaning: "The peacock's blue — beauty, grace and a little pride, woven into Kanchi borders for centuries.",
    slugs: ["chamundi-royal-blue", "mayil-peacock-pattu", "chettinad-indigo"],
  },
  {
    id: "kasavu",
    name: "Ivory & Gold",
    native: "കസവ്",
    hex: "#efe2c4",
    meaning: "Purity and calm — Kerala's kasavu, for Onam, temple mornings and quiet celebrations.",
    slugs: ["kasavu-onam-gold", "mangalagiri-ivory", "ambavilas-lavender"],
  },
] as const;

export type ColourId = (typeof COLOURS)[number]["id"];
export const colourById = (id: string) => COLOURS.find((c) => c.id === id);
