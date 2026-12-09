# Hoshitha Boutique: the royal redesign plan

The temple concept is retired. The new world is **royal: kings, queens, palaces and forts**.
The home page becomes **one opening and six shots**, built in the order below.
Every image and video prompt is in [02-asset-prompts.md](02-asset-prompts.md).

---

## Decisions (locked)

| Topic | Decision |
|---|---|
| Mood | Royal luxury: palaces, forts, durbar halls, queens. No temples. |
| Colours | **Dark royal first, then ivory.** The opening, hero films and silk story sit on black and emerald with antique gold. Product grids, categories and the footer sit on warm ivory and white. |
| Royal setting | **By product.** South Indian palace halls (carved teak, stained glass, brass lamps) for silk sarees. Rajasthani forts, sandstone courtyards and mirror halls for lehengas. All fictional, never a real named palace. |
| Story art | **Royal paintings, then photos.** The story of silk is told in original 19th-century-style Indian royal oil paintings. When the story reaches Hoshitha, the images become photographs: the past is painted, the present is photographed. |
| Logo | **Royal crest + wordmark**: a crowned "H" monogram in a palace-window cartouche, flanked by two peacocks, with HOSHITHA beneath. The crest alone is embroidered on the opening silk and used as the icon. |
| Categories | **Silk sarees · Daily wear · Lehengas.** Kanchipuram, Dharmavaram and Mysore stay as filters inside Silk. |
| Sound | A small **SOUND OFF / ON** switch in the corner. Soft royal music plays only after the visitor turns it on. |
| Languages | All six stay (English default, plus Tamil, Telugu, Kannada, Malayalam, Hindi). |
| Kept from the old site | Jasmine shower on add-to-bag; the saree finder quiz, moved to the collection page; bag, wishlist, account, product pages. |
| Removed | Temple worlds, thoranam, kolam, motifs, colour section, heirloom, weavers' section, golden thread, **compare + family vote**, the **floating WhatsApp button**. |

---

## The home page, top to bottom

### Shot 0: the opening (silk + crest)
- A full-screen **real silk** cloth in deep emerald.
- On first arrival, **gold zari stitches the crest into the cloth** by itself (an AI video, `O3`). The silk then keeps breathing gently (`O4`, looping).
- **HOSHITHA** fades in beneath the crest in gold type, with a small "Scroll to unveil" hint. The wordmark is real type, not embroidered, so it is always perfectly sharp.
- **The roll happens only when you scroll.** The cloth curls up from the bottom into a real 3D roll:
  - the roll thickens as it gathers;
  - the duller underside of the silk shows as it turns;
  - a soft shadow falls on the film underneath;
  - the roll lifts away at the top.
- **While it is still rolling**, scrolling back up unrolls it again: it follows your finger and the scroll wheel exactly, like pulling a real cloth.
- **Once the roll reaches the top, it is let go**: it lifts away, the royal film begins, and the opening is gone for the rest of the visit. Scrolling back up never brings it back.
- **Once per visit:** to see the opening again, the visitor closes the site and opens it again. Arriving straight on any other page (a shared product link) skips it too.

### Shot 1: the royal film
- Four AI films (`H1`–`H4`) play in a loop with soft silk-fold transitions between them. They follow a rhythm of wide → detail → golden-hour exterior → candlelit interior.
- Over them: the crest, one headline, one button ("Enter the collection") and four thin chapter bars to jump between films.

### Shot 2: the story (sideways scroll, inspired by Enigma)
- The page **pins and the story moves left as you scroll down.** It is one long track of 5 panels.
- The layout keeps Enigma's ideas:
  - images of different shapes and sizes at different heights: rectangles, tall portraits, circles cut from painted palace ceilings;
  - a thin horizontal line running through the whole track, and large faint arcs sweeping across it;
  - huge italic titles;
  - short bold paragraphs;
  - outlined oval buttons;
  - painted **cut-out creatures flying across the frames** (a silk moth, a peacock, a parrot), like Enigma's cupid.
- What we add on top:
  - every image moves at its own depth (parallax), so the track feels layered;
  - images open with a slow mask reveal as they arrive;
  - circles turn very slowly;
  - the cut-outs drift on their own paths;
  - a thin progress line shows where you are in the story.
- **Storyline: the story of silk → our story.**

| Panel | Title | Line (draft) | Images |
|---|---|---|---|
| 1 | BORN OF A THREAD | Long before it was worn, silk was a secret, unwound from a cocoon no bigger than a fingertip. | S1, S2, cut-out C1 (silk moth) |
| 2 | THE CLOTH OF KINGS | It crossed deserts and seas. Kings paid for it in gold and gave it as their finest gift. | S3, S4, S5 (circle), cut-out C2 (peacock) |
| 3 | WOVEN FOR QUEENS | In palace workshops, master weavers spent months on a single saree, with threads of real silver and gold. | S6, S7, S8 |
| 4 | MOTHER TO DAUGHTER | Then it was folded in muslin and handed down, wedding after wedding, queen to princess. | S9, S10 (circle), cut-out C3 (parrot) |
| 5 | AND NOW, HOSHITHA | **Your story goes here** (see "What I need from you"). The images become photographs: the same royal world, today. | S11, S12, S13 + oval button "Enter the collection" |

### Shot 3: the Silk edit (ivory, Agnès Toth layout)
- Title "The Silk Collection" with a small "Discover" link.
- **Left:** a large tile (2 columns × 2 rows) playing a short lifestyle film (`V1`), with "Discover the Silk Collection / View more".
- **Right:** 6 exclusive silk sarees on a soft grey background, **no prices**. Hovering a tile zooms in slowly; clicking opens the saree.

### Shot 4: the Lehenga edit (mirrored)
- The same layout flipped: **6 lehengas on the left, a lifestyle film (`V2`) on the right.**

### Shot 5: the three categories (Davaris layout)
- One full-screen film behind **three tall columns**: SILK SAREES · DAILY WEAR · LEHENGAS, separated by fine lines. Each column has a big title, "COLLECTION" beneath and a square "+" button.
- **Hover a column:**
  - its title turns gold;
  - a one-line description and "VIEW CATEGORY ↗" fade in;
  - the background changes to that category's film with a **vertical-strip wipe**: the new film slides in through narrow vertical bands, as in your screenshot.
- Films: `K0` is the resting film; `K1`–`K3` are one per category.
- **On phones:** three stacked full-width panels, each with its own film; tapping a panel opens it.

### Shot 6: the showcase strip (Agnès Toth Instagram row)
- A small centred title (e.g. "@hoshitha.boutique / Follow on Instagram").
- Then **10 tall lifestyle photos (`M1`–`M10`)** gliding endlessly from right to left. The strip speeds up slightly with scrolling, slows down on hover, and each photo can link to its saree.

### Header
- **Agnès Toth style:**
  - left: SILK · DAILY WEAR · LEHENGAS · OUR STORY;
  - centre: the crest with HOSHITHA;
  - right: language · LOG IN · BAG (0) · an outlined **ENQUIRE** button.
- Transparent with ivory text over the dark shots; solid ivory with dark text over the light shots.
- It hides when you scroll down and returns when you scroll up.

### Footer
- Dark royal footer over a slow, dimmed loop of the embroidered silk (`O4`), in the spirit of Davaris's video footer.
- Contents:
  - the large crest;
  - one line of brand promise;
  - columns: Shop / Help / The House;
  - a "Letters from the palace" newsletter field;
  - language switcher;
  - small print.

---

## Build order

The building work doesn't wait for the assets. I build every shot with temporary media first, then swap in your generated files as they arrive.

| # | Phase | What happens | Needs from you |
|---|---|---|---|
| 1 | **Foundation** | New colours and typography (big italic display serif + clean sans). Remove all temple sections, compare and the floating WhatsApp button. New catalogue with Silk / Daily wear / Lehenga (weaves as Silk filters). New header and footer shells. | nothing |
| 2 | **Shot 0: opening + scroll roll** | WebGL cloth that plays the stitch video, then the breathing loop. The real 3D roll is scrubbed by scroll and reversible. Gold wordmark reveal. | Logo `L1`, `L2`; opening `O1`–`O4` |
| 3 | **Shot 1: royal film** | Four-film loop, transitions, overlay and chapter bars. | `H1`–`H4` |
| 4 | **Shot 2: the story** | Pinned sideways track, 5 panels, arcs and line, parallax depths, mask reveals, cut-outs, progress line. | `S1`–`S13`, `C1`–`C3`, your story |
| 5 | **Shots 3 + 4: the edits** | Silk edit and lehenga edit, video tiles, product tiles, no prices. | `V1`, `V2`, products `P1`–`P12` |
| 6 | **Shot 5: categories** | Full-screen film with strip-wipe switching, hover reveals, mobile version. | `K0`–`K3` |
| 7 | **Shot 6: showcase strip** | Endless photo strip with scroll-linked speed. | `M1`–`M10` |
| 8 | **Header + footer, final** | Tone switching, menu for phones, footer video. | `O4` |
| 9 | **Inner pages** | Collection (filters for category, weave, colour, price; finder quiz), product page, bag, wishlist and account, restyled to the royal look. | `P13`–`P16` daily wear (optional) |
| 10 | **Sound + polish** | Sound switch with music. Speed tuning, phone check, reduced-motion mode, production build. | `A1` music |

**Generate assets in this order** so each phase is unblocked as soon as possible:
1. Logo
2. Opening
3. Hero films
4. Story images
5. Products and edit films
6. Category films
7. Showcase photos
8. Music

---

## How to hand the files to me

- The site is already built with a **labelled placeholder** in every slot (e.g. "VIDEO · H1 · H1-durbar-hall.mp4"), so you can see exactly where each file goes.
- Save every file into **`web/media-raw/royal/`**. Only the ID at the start of the name matters (`H1-…`, `S3-…`, `P7-…`); the rest can be anything.
- Then run `npm run media` inside the `web` folder (or ask me to). Every placeholder whose file has arrived switches to the real image or video. Nothing else needs changing.
- Download the **highest quality** each tool offers (largest image size; 1080p video where available). The exact file names are listed in the prompts file.
- Don't worry about file size, cropping or compression: I convert and optimise everything for the web.
- **Cut-outs** (`C1`–`C3`) come on a flat magenta background. I remove that background myself, so you don't need transparent PNGs.
- **Logo** comes gold-on-black. I turn it into a clean transparent version for the site.
- If a generation comes out wrong (extra fingers, melted text, a modern object in a palace), just regenerate. Each prompt ends with "No text, no watermark", and if text still appears, regenerate it.

> All AI product photos (`P1`–`P16`) are **placeholders for building and showing the design**. Before the site takes real orders, they must be replaced with photos of the actual sarees and lehengas you sell, so customers receive exactly what they see.

---

## What I need from you

1. **Your story, for panel 5.** These are facts I must not invent:
   - who started Hoshitha, and in which city;
   - when it started;
   - what the name "Hoshitha" means or why you chose it;
   - how you find your sarees (direct from weavers? which towns?);
   - the one promise you make every customer.

   A few lines in your own words is enough; I'll write the final text in the site's voice and show it to you.
2. **The ENQUIRE button** in the header: should it open WhatsApp chat or a contact form?
3. **Instagram handle** for the showcase strip, if you have one; otherwise I'll leave the label without a link.
