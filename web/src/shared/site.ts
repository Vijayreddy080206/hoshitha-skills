/** Site-wide settings. Phase 2 moves these into the admin panel. */
export const SITE = {
  name: "Hoshitha Boutique",
  /** WhatsApp number with country code, digits only. TODO: replace with the business number. */
  whatsapp: "919999999999",
  /** Instagram handle without the @, e.g. "hoshitha.boutique". null until there is one. */
  instagram: null as string | null,
  email: "hello@hoshitha.example",
};

export const whatsappLink = (text: string) => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;
