# Hoshitha Boutique: asset prompts

Every image and video for the royal redesign. Each prompt is complete on its own: copy the grey box and paste it as it is.
Save each result into **`web/media-raw/royal/`** with the file name shown.

**Tools**
- **Images:** Gemini → Nano Banana 3. Pick the largest size it offers.
- **Videos:** Gemini → Video (Veo). 8 seconds, 1080p if offered.
  - For `O3`, which needs a first *and* last frame, use **Google Flow → "Frames to video"** if the Gemini app only accepts one starting image.
- **Music:** Gemini's music tool (or any music generator you like).

**Tips that make a big difference**
- Generate **2–4 versions** of each asset and keep the best one. The first try is rarely the best.
- If a result has a flaw, don't rewrite the whole prompt. Reply in the same chat with a short fix, for example: *"Same image, but remove the extra hand on the left"*, or *"Same, but make the light warmer and the background darker"*.
- If any **text, letters, signatures or watermarks** appear in an image or video, regenerate it. Only the logo should contain words.
- **Same woman everywhere (optional):** generate `R1` first. Then attach it as a reference ("ingredient") when making the films and photos, and add the sentence *"The woman is the same person as in the reference image."*

---

## 1. Logo

### L1 · Master logo: crest + wordmark
`L1-logo-master.png` · Nano Banana 3 · 1:1
```text
Design a royal logo for HOSHITHA, a luxury Indian boutique of handwoven silk sarees and bridal lehengas.

The logo is a crest above a wordmark:
- The crest: an elegant monogram letter "H" in a high-contrast engraved serif (thin hairlines, thick stems, delicate bracketed serifs), set inside an ornate cartouche shaped like a cusped Indian palace window (a scalloped royal arch with a fine double outline). Above the cartouche sits a slim Indian royal crown with three pointed peaks, a small central jewel and tiny pearl drops. On each side, a graceful peacock faces inward toward the cartouche, standing on a scrolling paisley-and-acanthus base; each peacock's long tail sweeps down and curves around the bottom of the cartouche so the two tails nearly meet beneath it.
- The wordmark, below the crest: the word HOSHITHA in wide-spaced, high-contrast engraved serif capitals. Under it, much smaller, the word BOUTIQUE in spaced capitals between two short thin horizontal lines, each line ending in a tiny diamond.

Style: perfectly symmetrical and balanced, refined fine-line artwork like a jeweller's engraving or a royal seal; confident thick-and-thin strokes; crisp clean edges that will still read when small. Flat vector-style graphic: no shading, no gradients, no 3D, no texture, no mockup, no paper, no shadows.
Colour: one single flat antique-gold colour (#C9A45C) on a pure solid black background (#000000).
Layout: square 1:1 canvas, the whole logo centred with generous empty margin on all sides.
Spelling must be exactly HOSHITHA (H-O-S-H-I-T-H-A) and BOUTIQUE. No other words, letters or numbers anywhere.
```
Refinement prompts, used one at a time in the same chat after picking the best version:
```text
Keep this exact logo, but make all the lines finer and more even in weight, and simplify the peacock feathers slightly so the crest reads clearly at small sizes. Keep the spelling HOSHITHA exactly.
```
```text
Keep this exact logo and colours, but give more space between the crest and the word HOSHITHA, and make HOSHITHA slightly larger and more widely spaced.
```

### L2 · Crest only
For the embroidery, the site icon and the favicon.
`L2-crest.png` · Nano Banana 3 · 1:1 · **Attach: your final L1**
```text
Using the attached logo as the exact reference, create the crest on its own: only the crowned cusped-arch cartouche with the "H" monogram and the two peacocks with their tails. Remove the words HOSHITHA and BOUTIQUE and the lines beneath them completely.
Keep every detail of the crest identical to the reference: same shapes, same line weights, same proportions, perfectly symmetrical.
One flat antique-gold colour (#C9A45C) on a pure solid black background (#000000). Square 1:1, the crest centred and filling about 70% of the height. No text, no shading, no gradients, no 3D.
```

### L3 · Logo on ivory
For light backgrounds, invoices and packaging.
`L3-logo-ivory.png` · Nano Banana 3 · 1:1 · **Attach: your final L1**
```text
Recreate the attached logo exactly (same crest, same monogram, same peacocks, same wordmark HOSHITHA and BOUTIQUE, same proportions and line weights), but render it in a single flat deep royal maroon colour (#4A0E1C) on a plain solid warm ivory background (#F6F1E7). Flat vector-style graphic: no shading, no gradients, no texture, no 3D. Square 1:1, centred with generous margin. Spelling exactly HOSHITHA.
```

---

## 2. Opening: silk and crest

### O1 · Plain silk
The first frame.
`O1-silk-plain.png` · Nano Banana 3 · 16:9
```text
Ultra-realistic macro photograph of a single sheet of heavy, luxurious emerald-green mulberry silk (deep bottle green, around #0E4A33) filling the entire frame edge to edge, with nothing else in view.
The silk lies in soft, wide, flowing folds that run diagonally from the upper left to the lower right; the CENTRE of the frame is a calm, smooth, almost flat area of silk (this is where an emblem will be embroidered later), with the folds gathering more toward the edges.
Lighting: one soft directional light from the upper left rakes across the cloth, giving a liquid, glossy sheen on the crests of the folds and deep, velvety dark-green shadows in the valleys. Up close you can see the fine woven texture and slight slub of real handwoven silk.
Mood: dark, quiet, royal, expensive. Colour stays rich emerald, never mint or pale.
Photorealistic, shot on a medium-format camera with a macro lens, extremely sharp, maximum resolution. Aspect ratio 16:9.
No text, no logo, no embroidery, no objects, no hands, no watermark.
```

### O2 · The same silk with the crest embroidered
The last frame.
`O2-silk-embroidered.png` · Nano Banana 3 · 16:9 · **Attach: O1 first, then L2**
```text
Use the first attached image (the emerald silk) as the base, and keep it EXACTLY the same: same silk, same folds, same colour, same lighting, same framing.
Embroider the emblem from the second attached image into the very centre of the silk, about 45% of the frame height, perfectly upright and symmetrical, with every line of the design accurate.
The embroidery is luxurious hand zardozi work in real metallic gold thread: the main shapes are raised, padded satin stitches in warm antique gold; the outlines are couched gold cord; the crown is studded with tiny gold beads and a few small seed pearls; the peacock feathers have fine gold sequins at their tips. The embroidery stands slightly raised from the silk and casts tiny fine shadows onto it.
The embroidery follows the cloth naturally: where the silk gently curves, the emblem curves with it.
The gold catches the light from the upper left with crisp, bright highlights and soft darker gold in the recesses; it looks heavy, precious and real.
Photorealistic macro photograph, extremely sharp. Aspect ratio 16:9.
No words or letters anywhere (the emblem has none), no watermark, no hands, no needle.
```

### O3 · The crest stitches itself
The opening animation.
`O3-embroidery.mp4` · Veo · 16:9 · 8 s · **First frame: O1 · Last frame: O2** (Flow → Frames to video)
```text
Locked-off macro shot of a sheet of emerald-green silk; the camera never moves.
As if by magic, a single fine gold thread appears and begins to embroider the emblem into the silk by itself: first it traces the outline of the crowned arch, starting at the top centre and running down both sides at once, symmetrically; then the peacocks and the "H" monogram fill in, stitch by raised stitch, from the centre outward. The gold stitches rise slightly from the cloth as they form, and a soft glint of light travels along each new line of gold. By the end, the complete embroidered emblem rests on the silk exactly as in the last frame.
Meanwhile the silk breathes very gently, as if a slow, warm breeze passes beneath it.
Mood: calm, precious, magical but believable; rich emerald and warm gold, deep shadows, photorealistic.
No hands, no needle, no people, no text, no watermark.
Audio: a very soft shimmering whisper of thread being drawn through silk, nothing else.
```

### O4 · The embroidered silk breathing
A loop.
`O4-silk-loop.mp4` · Veo · 16:9 · 8 s · **Starting image: O2**
```text
Locked-off macro shot of the embroidered emerald silk from the starting image; the camera does not move at all.
The silk ripples very gently and slowly, as if a soft breeze passes underneath it; the gold zardozi emblem moves naturally with the cloth and catches the light from the upper left with small, slow, soft glints that travel across the gold.
Nothing else happens. Calm, hypnotic, luxurious, photorealistic. The last moment should look almost the same as the first so the clip can loop.
No people, no hands, no text, no watermark.
Audio: near silence, a faint rustle of silk.
```

---

## 3. Optional: the Hoshitha muse

### R1 · Muse reference portrait
Use it to keep the same woman across the films and photos.
`R1-muse.png` · Nano Banana 3 · 3:4
```text
Photorealistic editorial portrait of an Indian woman in her late twenties with warm medium-brown skin, dark expressive eyes, softly defined brows, long dark hair worn in a low, neat bun, a small red bindi, natural real skin texture and a calm, dignified, quietly confident expression. She wears a heavy handwoven deep-emerald silk saree with a broad antique-gold zari border, draped in the classic nivi style with the pallu over her left shoulder, an antique gold necklace with small emerald drops and gold jhumka earrings.
Waist-up, three-quarter view, looking slightly past the camera.
Setting: a softly blurred royal palace interior with warm lamp light and carved dark teak.
Luxury editorial fashion photograph, medium-format camera, 80mm lens, soft window light, fine film grain. Aspect ratio 3:4. No text, no watermark.
```

---

## 4. Shot 1: the royal films

All four use the same look, so they cut together as one film.

### H1 · The Durbar Hall (silk)
`H1-durbar-hall.mp4` · Veo · 16:9 · 8 s
```text
A slow, smooth backward dolly shot down the centre aisle of a grand Indian palace durbar hall: rows of tall carved dark-teak pillars with gilded capitals, a high ceiling of coloured stained glass, crystal chandeliers glowing warmly, a polished marble floor reflecting the light.
An Indian woman in her late twenties walks slowly and confidently toward the camera. She wears a heavy handwoven deep-emerald silk saree with a broad antique-gold zari border, draped in the nivi style; the pallu falls from her left shoulder and trails gracefully behind her. Antique gold necklace with emerald drops, gold jhumka earrings, jasmine in a low bun. Her expression is calm and regal; she does not look into the camera.
Late-afternoon sunlight falls in long golden shafts through tall side windows; fine dust glitters slowly in the beams.
Style: cinematic luxury film, ARRI Alexa 35, vintage anamorphic lenses, 24 fps, shallow depth of field, gentle film grain. Warm golden light with deep velvety shadows; palette of emerald, maroon, ivory and antique gold; natural skin tones. Slow, graceful movement, perfectly stabilised camera. A fictional palace, not any real landmark.
No text, no logos, no watermarks, no subtitles.
Audio: quiet hall ambience, soft footsteps on marble, no dialogue, no music.
```

### H2 · The Pallu (silk detail)
`H2-pallu.mp4` · Veo · 16:9 · 8 s
```text
Extreme close-up in graceful slow motion: a woman's hand, wearing a few thin gold bangles, lifts the pallu of a crimson-red handwoven silk saree that is densely woven with gold zari peacocks and paisleys, raises it toward a tall palace window, and lets it fall. The heavy silk ripples and folds as it drops, and the gold zari flashes as it catches the warm window light.
Background in soft focus: a carved wooden jharokha window with coloured glass panes and a glowing brass oil lamp.
The camera drifts slowly to the right.
Style: cinematic luxury film, ARRI Alexa 35, macro lens, 24 fps, very shallow depth of field, gentle film grain; warm golden light, deep shadows; crimson, gold and dark wood tones. A fictional palace interior.
No faces needed, no text, no logos, no watermarks, no subtitles.
Audio: soft rustle of heavy silk, faint room tone, no music, no dialogue.
```

### H3 · The Fort at Golden Hour (lehenga)
`H3-fort-golden-hour.mp4` · Veo · 16:9 · 8 s
```text
Wide cinematic shot at golden hour on the high sandstone terrace of a fictional Rajasthani hill fort: carved jharokha balconies and small domed chhatris behind, honey-coloured stone glowing in the low sun, a vast hazy valley far below.
A young Indian woman stands at the carved parapet in an ivory and blush-rose bridal lehenga covered in fine gold zardozi embroidery, with a fitted embroidered blouse and gold kundan jewellery. The warm wind slowly lifts her long sheer embroidered dupatta into a high, floating arc behind her; the hem of the flared skirt sways.
The camera orbits slowly around her from left to right, keeping her in the centre; gentle warm sun flare; a few pigeons glide far in the distance.
Style: cinematic luxury film, ARRI Alexa 35, anamorphic lenses, 24 fps, shallow depth of field, gentle film grain; warm golden-hour light with soft shadows; ivory, rose, sandstone and antique gold. Slow, graceful, stabilised camera. Not a real identifiable fort.
No text, no logos, no watermarks, no subtitles.
Audio: soft wind and distant birds, no music, no dialogue.
```

### H4 · The Mirror Palace (lehenga)
`H4-mirror-palace.mp4` · Veo · 16:9 · 8 s
```text
Inside a fictional mirror palace hall (sheesh mahal style): the walls and domed ceiling are covered in thousands of tiny convex mirror pieces set in gold and ivory floral inlay, lit only by dozens of small flickering oil lamps placed along the floor and in wall niches.
A woman in a deep maroon velvet lehenga with heavy antique-gold zardozi embroidery and a sheer gold-edged dupatta slowly turns in a full circle in the centre of the hall; the wide skirt swirls outward, and the thousands of mirrors glitter around her like a night sky full of stars.
The camera pushes in slowly toward her.
Style: cinematic luxury film, ARRI Alexa 35, anamorphic lenses, 24 fps, shallow depth of field, gentle film grain; warm candlelight only, deep shadows, sparkling highlights; maroon, gold and warm black. Intimate, magical, royal.
No text, no logos, no watermarks, no subtitles.
Audio: faint crackle of oil lamps, soft swish of fabric, no music, no dialogue.
```

---

## 5. Shot 2: the story

The past is painted, the present is photographed.

The ratio in each heading is the shape I'll show it in. **Circle** images are made square; I cut them into circles.

### Panel 1 · BORN OF A THREAD

#### S1 · The queen and the cocoon
`S1-queen-cocoon.png` · 3:2
```text
An original oil painting on canvas in the tradition of 19th-century Indian royal court portraiture (the era of Raja Ravi Varma). A young Indian queen in a soft ivory silk wrap and delicate gold jewellery sits in a royal garden of mulberry trees at dawn, holding a single pale silk cocoon in her open palm and studying it with quiet wonder. Two attendants stand behind her holding a brass tray piled with cocoons. Soft early sunlight filters through the mulberry leaves; a carved palace pavilion fades into the misty background.
Style: academic realism, rich glazes, soft visible brushwork, warm umber shadows, glowing jewel tones of emerald, saffron and burnished gold, faint fine craquelure like a museum piece. Dignified, serene faces. A new, original composition, not a copy of any existing painting.
Aspect ratio 3:2. No text, no signature, no frame, no border, no watermark.
```

#### S2 · The first thread
`S2-golden-thread.png` · 4:5
```text
An original oil painting on canvas in the tradition of 19th-century Indian royal portraiture. A close, intimate portrait of a young noblewoman against a deep, dark umber background, lit by a single warm candle from the left (strong chiaroscuro). Between the fingertips of both raised hands she draws out one fine, glowing golden silk thread that catches the candlelight and runs across the canvas. She wears a deep crimson silk blouse, a thin gold necklace and pearl earrings; her gaze is lowered to the thread, calm and absorbed.
Style: academic realism, soft visible brushwork, rich glazes, glowing gold highlights, warm skin tones, faint craquelure. Original composition, not a copy of any existing painting.
Aspect ratio 4:5. No text, no signature, no frame, no border, no watermark.
```

#### C1 · Cut-out: the silk moth
`C1-silk-moth.png` · 1:1
```text
A single silk moth with broad, soft, creamy-white wings fully spread in flight, delicate feathery antennae, faint pearly sheen on the wings, painted as an original oil painting in the style of 19th-century Indian academic realism with soft brushwork and warm highlights.
The whole moth is fully visible with generous empty margin around it, isolated on a perfectly flat, solid pure magenta background (#FF00FF), evenly lit, with no shadow, no ground, no gradient and no other objects.
Aspect ratio 1:1. No text, no signature, no frame, no watermark.
```

### Panel 2 · THE CLOTH OF KINGS

#### S3 · The silk caravan
`S3-silk-caravan.png` · 16:9
```text
An original oil painting in the tradition of 19th-century Indian royal court painting. At dusk, a royal caravan passes through the great arched gateway of a fictional sandstone fort: richly caparisoned elephants and camels carry bales of shimmering silk wrapped in crimson and gold cloth; turbaned attendants walk beside them holding brass lanterns; the sky glows deep orange and violet behind the fort walls, and the first lamps flicker in the gateway.
Style: academic realism, rich glazes, soft visible brushwork, warm golden light and deep shadows, jewel tones of crimson, saffron, emerald and gold, faint craquelure. Original composition, not a copy of any existing painting, not a real identifiable fort.
Aspect ratio 16:9. No text, no signature, no frame, no border, no watermark.
```

#### S4 · The gift to the Maharaja
`S4-durbar-gift.png` · 3:2
```text
An original oil painting in the tradition of 19th-century Indian royal court painting. Inside a magnificent durbar hall with carved pillars and heavy velvet drapes, a master weaver kneels before a Maharaja seated on a gilded throne, presenting a folded bolt of shimmering emerald silk with a gold border on a polished silver tray. The Maharaja, in a jewelled turban and brocade achkan, leans forward with interest; a queen in a crimson silk saree stands beside the throne; courtiers watch from the shadows. Warm light falls from a high window onto the silk, which glows as the brightest thing in the painting.
Style: academic realism, rich glazes, visible brushwork, deep warm shadows, glowing jewel tones of emerald, crimson and burnished gold, faint craquelure. Original composition, not a copy of any existing painting.
Aspect ratio 3:2. No text, no signature, no frame, no border, no watermark.
```

#### S5 · The palace ceiling (circle)
`S5-ceiling-medallion.png` · 1:1
```text
Looking straight up into the centre of a painted royal palace dome ceiling: a circular fresco medallion in the style of 19th-century Indian palace murals. A ring of graceful peacocks and parrots perched among curling vines and paisley scrolls surrounds a soft pale-blue painted sky; in the very centre, a single coil of golden silk thread floats, glowing. The medallion is framed by a carved and gilded circular moulding.
Rich colours: turquoise, emerald, rose, ivory and burnished gold; soft aged fresco texture with faint craquelure.
Perfectly centred, symmetrical, the circle filling the square frame edge to edge. Aspect ratio 1:1. No text, no signature, no watermark.
```

#### C2 · Cut-out: the peacock in flight
`C2-peacock.png` · 1:1
```text
A single Indian peacock in graceful flight, wings open, long train of tail feathers streaming behind it in a gentle curve, iridescent blue neck and emerald-and-gold eyed feathers, painted as an original oil painting in the style of 19th-century Indian academic realism with soft brushwork and glowing highlights.
The whole bird including the full tail is visible with empty margin around it, isolated on a perfectly flat, solid pure magenta background (#FF00FF), evenly lit, with no shadow, no ground, no gradient and no other objects.
Aspect ratio 1:1. No text, no signature, no frame, no watermark.
```

### Panel 3 · WOVEN FOR QUEENS

#### S6 · The palace loom
`S6-palace-loom.png` · 3:4
```text
An original oil painting in the tradition of 19th-century Indian royal court painting. In a quiet palace weaving hall with tall arched windows, an elderly master weaver with a white moustache and a simple white turban sits at a large wooden handloom, his hands guiding the shuttle. Hundreds of fine silk threads stretch toward the viewer, and a band of gold zari is half-woven into a deep crimson silk saree on the loom. Shafts of warm light fall across the threads, making the gold shine; spools of coloured silk rest in a basket beside him.
Style: academic realism, rich glazes, visible brushwork, warm umber shadows, glowing gold and crimson, faint craquelure. Original composition, not a copy of any existing painting.
Aspect ratio 3:4. No text, no signature, no frame, no border, no watermark.
```

#### S7 · Threads of real gold
`S7-zari-hands.png` · 3:2
```text
An original oil painting in the tradition of 19th-century Indian academic realism. A close-up still life of two skilled hands winding fine gold zari thread from a wooden spool onto a small brass reel, on a dark carved wooden table. Beside them: a velvet cloth holding skeins of gold and silver thread, a small brass oil lamp casting warm light, and a few loose pearls. The gold threads glow brilliantly against the dark background.
Style: rich glazes, soft visible brushwork, strong warm chiaroscuro, burnished gold and deep umber, faint craquelure. Original composition.
Aspect ratio 3:2. No text, no signature, no frame, no border, no watermark.
```

#### S8 · The Maharani
`S8-maharani.png` · 4:5
```text
An original oil painting in the tradition of 19th-century Indian royal court portraiture. A full-length portrait of a Maharani seated on a carved and gilded throne-chair upholstered in emerald velvet. She wears a heavy handwoven royal-purple silk saree with a very broad gold zari border, draped elegantly, with an antique gold and emerald necklace, gold bangles, and jasmine in her hair; in one hand she holds a peacock-feather fan. Behind her, heavy velvet drapes and a tall window with a glimpse of a palace garden at sunset. Her expression is serene, proud and kind.
Style: academic realism, rich glazes, soft visible brushwork, warm light, jewel tones of purple, emerald and burnished gold, faint craquelure. Original composition, not a copy of any existing painting.
Aspect ratio 4:5. No text, no signature, no frame, no border, no watermark.
```

### Panel 4 · MOTHER TO DAUGHTER

#### S9 · The heirloom
`S9-mother-daughter.png` · 3:2
```text
An original oil painting in the tradition of 19th-century Indian royal court painting. In a royal dressing chamber, an elegant queen mother gently drapes the gold-bordered pallu of a deep crimson silk saree over the shoulder of her young daughter, a princess, as they both look into a tall gilded mirror. Open jewellery boxes, a brass lamp and strands of jasmine rest on a carved dressing table; soft warm light from a latticed window falls across them. The mood is tender, proud and quiet: a treasure being handed down.
Style: academic realism, rich glazes, visible brushwork, warm golden light, crimson, ivory and burnished gold, faint craquelure. Original composition, not a copy of any existing painting.
Aspect ratio 3:2. No text, no signature, no frame, no border, no watermark.
```

#### S10 · The treasure chest (circle)
`S10-treasure-chest.png` · 1:1
```text
An original oil painting in the style of 19th-century Indian academic realism. Seen from above: an open antique carved rosewood chest with brass corners, holding neatly folded silk sarees in emerald, crimson, saffron and royal purple, each showing a strip of gold zari border, wrapped partly in thin white muslin, with fresh jasmine flowers scattered on top. Warm lamplight from the side, deep shadows at the edges.
Composition centred so it can be cropped into a circle. Rich glazes, soft brushwork, faint craquelure.
Aspect ratio 1:1. No text, no signature, no frame, no watermark.
```

#### C3 · Cut-out: the parrot with the thread
`C3-parrot.png` · 1:1
```text
A single green Indian rose-ringed parrot in flight, wings spread, carrying one long fine golden silk thread in its beak; the thread trails behind it in a graceful loose curve. Painted as an original oil painting in the style of 19th-century Indian academic realism with soft brushwork and warm highlights.
The whole bird and the whole thread are visible with empty margin around them, isolated on a perfectly flat, solid pure magenta background (#FF00FF), evenly lit, with no shadow, no ground, no gradient and no other objects.
Aspect ratio 1:1. No text, no signature, no frame, no watermark.
```

### Panel 5 · AND NOW, HOSHITHA (photographs)

#### S11 · The same palace, today
`S11-today-corridor.png` · 4:5
```text
Luxury editorial fashion photograph. In a long palace corridor with carved arches, black-and-white marble floor and warm afternoon light pouring through the arches, a contemporary Indian woman in her late twenties walks toward the camera wearing a handwoven deep-emerald silk saree with a broad antique-gold zari border, draped in the nivi style with the pallu over her left shoulder, minimal fine gold jewellery, hair in a low bun with jasmine. Natural, confident expression, mid-stride, the pallu moving slightly.
Shot on a medium-format camera, 80mm lens, natural light with warm practical lamps, soft shadows, rich but natural colour, fine film grain, sharp fabric detail. A fictional palace, not a real landmark. Real skin texture.
Aspect ratio 4:5. No text, no logo, no watermark.
```

#### S12 · The Hoshitha box
`S12-hoshitha-box.png` · 3:2 · **Attach: L2 (crest)**
```text
Luxury still-life product photograph. On a dark carved wooden table beside a tall palace window, a rigid ivory gift box lies open; its lid is embossed with the attached crest in gold foil (reproduce the crest exactly and keep it centred on the lid, with no added words). Inside the box, on ivory tissue paper, a handwoven crimson silk saree is folded neatly, its gold zari border on top, with a small string of fresh jasmine resting on it and a thin gold ribbon loosened beside the box. Soft warm window light from the left, gentle shadows, shallow depth of field.
Medium-format camera, 80mm lens, rich natural colour, fine film grain, sharp detail on the silk and the gold foil.
Aspect ratio 3:2. No other text, no watermark.
```

#### S13 · The bride on the fort steps
`S13-fort-steps.png` · 3:4
```text
Luxury editorial bridal photograph. A young Indian woman in a blush-rose and ivory lehenga covered in fine gold zardozi embroidery sits on the wide sandstone steps of a fort courtyard at golden hour, laughing naturally as she looks to one side; the flared skirt spreads across the steps around her and the sheer dupatta catches the light. Carved jharokha balconies glow warmly behind her.
Medium-format camera, 80mm lens, warm golden-hour light, soft shadows, rich natural colour, fine film grain. A fictional fort, not a real landmark. Real skin texture, candid feeling.
Aspect ratio 3:4. No text, no logo, no watermark.
```

### Backdrop · the sky behind the whole story

#### B1 · The painted sky
`B1-story-sky.png` · **21:9** (as wide as the tool allows)

The whole story wall hangs in front of this. It drifts slowly behind the paintings as the visitor scrolls, and the site dims it, so it must be quiet: a mood, not a picture. It also tells the story: dark and stormy on the left, where the history begins, slowly opening to a warm golden light on the right, where the story reaches Hoshitha.
```text
Museum-quality oil painting: the painted sky from the background of a 19th-century Indian royal court portrait, filling the entire canvas edge to edge. Towering, slow-rolling cumulus clouds in deep umber, burnt sienna, warm sepia and smoky brown, their rims catching a soft antique-gold light. Loose, confident, visible brushstrokes, glazed layers, fine canvas weave and faint age craquelure, like a varnished Old Master canvas seen by candlelight.
Composition for a very wide banner that will carry paintings and lettering: the heaviest cloud masses gather in the upper and lower thirds, and a calmer, darker, softer band runs horizontally through the middle of the frame. Overall dark and low in contrast (mostly deep shadow tones with only gentle highlights), so whatever is placed on top stays the focus.
The light changes slowly from left to right: on the far left the clouds are dense, dark and stormy, like dusk; towards the right they gradually loosen and part, and a faint, warm golden dawn glow breathes through from behind them. No sun disc, no rays.
Only sky and clouds: no horizon, no land, no buildings, no birds, no people, no stars. No frame, no border, no vignette.
Aspect ratio 21:9, highest resolution. No text, no logo, no watermark.
```
If the first try is too bright or too busy, ask again with: "darker, calmer, fewer highlights, softer edges, more empty shadow".

---

## 6. Shots 3 + 4: the edit films

### V1 · Silk edit film
For the large tile on the left.
`V1-silk-edit.mp4` · Veo · **9:16** · 8 s
```text
Vertical cinematic shot. A woman in a ruby-red handwoven silk saree with a broad gold zari border sits on a cushioned window seat inside a carved palace jharokha, soft afternoon light pouring through coloured glass panes. She slowly lifts the gold-bordered pallu and settles it over her shoulder, then turns her face gently toward the light with a calm, content expression. Antique gold jewellery, jasmine in her hair.
The camera pushes in very slowly.
Style: cinematic luxury film, ARRI Alexa 35, 24 fps, shallow depth of field, gentle film grain; warm golden light, deep shadows; ruby, gold, emerald glass and dark wood. A fictional palace.
No text, no logos, no watermarks, no subtitles. Audio: soft room tone and a faint rustle of silk, no music.
```

### V2 · Lehenga edit film
For the large tile on the right.
`V2-lehenga-edit.mp4` · Veo · **9:16** · 8 s
```text
Vertical cinematic shot. A woman in a deep emerald raw-silk lehenga with wide gold gota-patti borders and a sheer gold-edged dupatta walks slowly down a curving sandstone staircase in a fort courtyard at late golden hour; the full skirt sways with each step, and the dupatta floats behind her. Gold kundan earrings and a maang tikka. She glances down over her shoulder with a soft smile.
The camera follows her down smoothly from slightly below.
Style: cinematic luxury film, ARRI Alexa 35, 24 fps, shallow depth of field, gentle film grain; warm golden-hour light, soft shadows; emerald, gold and honey sandstone. A fictional fort.
No text, no logos, no watermarks, no subtitles. Audio: soft footsteps on stone and faint wind, no music.
```

---

## 7. Products: studio photographs

All products use the **same studio set**, so the grid looks like one collection: a warm light-grey seamless background, soft even light and a gentle shadow.
**Ratio 4:5 for all.**

> These are design placeholders. Replace them with photos of your real pieces before taking orders.

### Silk sarees (Shot 3)

#### P1 · Rajmahal Emerald (Kanchipuram)
`P1-rajmahal-emerald.png`
```text
Luxury e-commerce product photograph on a seamless warm light-grey studio background (#ECEAE6), soft even diffused studio lighting from above and slightly to the front, with a gentle soft shadow beneath the product.
The product: a handwoven Kanchipuram silk saree in rich deep emerald green with a broad antique-gold zari border in a contrasting style, small gold mango (paisley) motifs scattered across the body, and a grand gold pallu with bands of peacocks. It is presented the way luxury Indian boutiques show sarees: neatly folded into a crisp rectangle, with the decorated pallu fanned out in soft, even pleats across the front so the border and pallu design are clearly visible.
Centred, photographed straight on from slightly above, the saree filling about 60% of the frame. Crisp fabric detail: the weave and the metallic sheen of the zari are clearly visible.
No model, no mannequin, no hands, no props, no text, no watermark. Aspect ratio 4:5.
```

#### P2 · Durbar Ruby (Kanchipuram)
`P2-durbar-ruby.png`
```text
Luxury e-commerce product photograph on a seamless warm light-grey studio background (#ECEAE6), soft even diffused studio lighting, a gentle soft shadow beneath the product.
The product: a handwoven Kanchipuram silk saree in deep ruby red with a contrasting bottle-green border edged in gold zari, a body of small gold dots, and a rich gold pallu woven with royal elephants and paisleys. Presented neatly folded into a crisp rectangle with the pallu fanned out in soft, even pleats across the front so the border and pallu design are clearly visible.
Centred, straight on from slightly above, filling about 60% of the frame, crisp fabric and zari detail.
No model, no mannequin, no hands, no props, no text, no watermark. Aspect ratio 4:5.
```

#### P3 · Maharani Gold (Dharmavaram)
`P3-maharani-gold.png`
```text
Luxury e-commerce product photograph on a seamless warm light-grey studio background (#ECEAE6), soft even diffused studio lighting, a gentle soft shadow beneath the product.
The product: a handwoven Dharmavaram silk saree with a shimmering gold tissue body, a very broad deep maroon border with a gold brocade edge, and a heavily brocaded maroon-and-gold pallu with large paisley motifs. Presented neatly folded into a crisp rectangle with the pallu fanned out in soft, even pleats across the front so the border and pallu design are clearly visible.
Centred, straight on from slightly above, filling about 60% of the frame, crisp fabric and zari detail.
No model, no mannequin, no hands, no props, no text, no watermark. Aspect ratio 4:5.
```

#### P4 · Royal Neelam (Mysore silk)
`P4-royal-neelam.png`
```text
Luxury e-commerce product photograph on a seamless warm light-grey studio background (#ECEAE6), soft even diffused studio lighting, a gentle soft shadow beneath the product.
The product: a lightweight, fluid Mysore crepe silk saree in deep sapphire blue with a slim, elegant pure-gold zari border and tiny gold dots across the body; the pallu has fine gold stripes. Presented neatly folded into a crisp rectangle with the pallu fanned out in soft, even pleats across the front, showing the soft matte-lustre drape of crepe silk.
Centred, straight on from slightly above, filling about 60% of the frame, crisp fabric detail.
No model, no mannequin, no hands, no props, no text, no watermark. Aspect ratio 4:5.
```

#### P5 · Rani Pink Durbar (Dharmavaram)
`P5-rani-pink-durbar.png`
```text
Luxury e-commerce product photograph on a seamless warm light-grey studio background (#ECEAE6), soft even diffused studio lighting, a gentle soft shadow beneath the product.
The product: a handwoven Dharmavaram silk saree in rani pink shot silk that glows orange where the light catches it, with a broad gold zari border and a rich brocaded gold pallu with parrots and vines. Presented neatly folded into a crisp rectangle with the pallu fanned out in soft, even pleats across the front so the two-tone shimmer, border and pallu are clearly visible.
Centred, straight on from slightly above, filling about 60% of the frame, crisp fabric and zari detail.
No model, no mannequin, no hands, no props, no text, no watermark. Aspect ratio 4:5.
```

#### P6 · Ivory Palace (Kanchipuram)
`P6-ivory-palace.png`
```text
Luxury e-commerce product photograph on a seamless warm light-grey studio background (#ECEAE6), soft even diffused studio lighting, a gentle soft shadow beneath the product.
The product: a handwoven Kanchipuram silk saree in soft ivory with fine gold checks across the body, a contrasting deep red and gold zari border, and a gold pallu with bands of small swans and paisleys. Presented neatly folded into a crisp rectangle with the pallu fanned out in soft, even pleats across the front so the border and pallu design are clearly visible.
Centred, straight on from slightly above, filling about 60% of the frame, crisp fabric and zari detail.
No model, no mannequin, no hands, no props, no text, no watermark. Aspect ratio 4:5.
```

### Lehengas (Shot 4)

#### P7 · Sheesh Mahal Maroon
`P7-sheesh-mahal-maroon.png`
```text
Luxury e-commerce product photograph on a seamless warm light-grey studio background (#ECEAE6), soft even diffused studio lighting, a gentle soft shadow on the floor.
The product: a bridal lehenga in deep maroon velvet, the full flared skirt covered in antique-gold zardozi embroidery with small mirror-work accents and a scalloped gold hem border; a matching fitted embroidered blouse; a sheer maroon dupatta with a gold border draped over one shoulder. Displayed on an invisible ghost mannequin (no visible mannequin, no body), front view, the skirt spread evenly and flaring outward, the whole outfit visible from neckline to hem.
Centred, filling about 75% of the frame height, crisp embroidery detail.
No model, no visible mannequin, no hands, no props, no text, no watermark. Aspect ratio 4:5.
```

#### P8 · Gulabi Bagh Blush
`P8-gulabi-bagh-blush.png`
```text
Luxury e-commerce product photograph on a seamless warm light-grey studio background (#ECEAE6), soft even diffused studio lighting, a gentle soft shadow on the floor.
The product: a lehenga in soft blush-pink raw silk with delicate ivory and pale-gold floral threadwork, tiny pearls and a fine scalloped hem; a matching embroidered blouse; a sheer blush organza dupatta with a pearl-edged border draped over one shoulder. Displayed on an invisible ghost mannequin (no visible mannequin, no body), front view, the skirt flaring evenly, the whole outfit visible.
Centred, filling about 75% of the frame height, crisp embroidery detail.
No model, no visible mannequin, no hands, no props, no text, no watermark. Aspect ratio 4:5.
```

#### P9 · Jharokha Emerald
`P9-jharokha-emerald.png`
```text
Luxury e-commerce product photograph on a seamless warm light-grey studio background (#ECEAE6), soft even diffused studio lighting, a gentle soft shadow on the floor.
The product: a lehenga in deep emerald raw silk with wide bands of gold gota-patti work at the hem and gold floral bootis across the skirt; a matching gold-trimmed blouse; a sheer emerald dupatta with a broad gold gota border draped over one shoulder. Displayed on an invisible ghost mannequin (no visible mannequin, no body), front view, the skirt flaring evenly, the whole outfit visible.
Centred, filling about 75% of the frame height, crisp detail.
No model, no visible mannequin, no hands, no props, no text, no watermark. Aspect ratio 4:5.
```

#### P10 · Kesar Darwaza
`P10-kesar-darwaza.png`
```text
Luxury e-commerce product photograph on a seamless warm light-grey studio background (#ECEAE6), soft even diffused studio lighting, a gentle soft shadow on the floor.
The product: a festive lehenga in saffron-marigold silk with rich gold zari panels and a deep magenta hem border; a matching blouse with gold embroidery; a magenta dupatta with a gold border draped over one shoulder. Displayed on an invisible ghost mannequin (no visible mannequin, no body), front view, the skirt flaring evenly, the whole outfit visible.
Centred, filling about 75% of the frame height, crisp detail.
No model, no visible mannequin, no hands, no props, no text, no watermark. Aspect ratio 4:5.
```

#### P11 · Chandni Ivory
`P11-chandni-ivory.png`
```text
Luxury e-commerce product photograph on a seamless warm light-grey studio background (#ECEAE6), soft even diffused studio lighting, a gentle soft shadow on the floor.
The product: an ivory lehenga with fine silver threadwork, tiny crystals and pearls in a moonlit floral pattern; a matching blouse; a sheer ivory net dupatta with a silver scalloped border draped over one shoulder. Displayed on an invisible ghost mannequin (no visible mannequin, no body), front view, the skirt flaring evenly, the whole outfit visible.
Centred, filling about 75% of the frame height, crisp detail of the silver work.
No model, no visible mannequin, no hands, no props, no text, no watermark. Aspect ratio 4:5.
```

#### P12 · Raat Rani Navy
`P12-raat-rani-navy.png`
```text
Luxury e-commerce product photograph on a seamless warm light-grey studio background (#ECEAE6), soft even diffused studio lighting, a gentle soft shadow on the floor.
The product: a lehenga in midnight-navy velvet with antique-gold zardozi embroidery of night-blooming flowers and vines rising from the hem; a matching embroidered blouse; a sheer navy dupatta with a fine gold border draped over one shoulder. Displayed on an invisible ghost mannequin (no visible mannequin, no body), front view, the skirt flaring evenly, the whole outfit visible.
Centred, filling about 75% of the frame height, crisp embroidery detail.
No model, no visible mannequin, no hands, no props, no text, no watermark. Aspect ratio 4:5.
```

### Daily wear (optional, for the collection page)

#### P13 · Morning Mangalagiri
`P13-morning-mangalagiri.png`
```text
Luxury e-commerce product photograph on a seamless warm light-grey studio background (#ECEAE6), soft even diffused studio lighting, a gentle soft shadow beneath the product.
The product: a handloom cotton saree in soft ivory with a slim gold zari border and fine woven lines on the pallu, crisp and breathable. Presented neatly folded into a crisp rectangle with the pallu fanned out in soft, even pleats across the front.
Centred, straight on from slightly above, filling about 60% of the frame, crisp detail of the cotton weave.
No model, no mannequin, no hands, no props, no text, no watermark. Aspect ratio 4:5.
```

#### P14 · Indigo Kattam
`P14-indigo-kattam.png`
```text
Luxury e-commerce product photograph on a seamless warm light-grey studio background (#ECEAE6), soft even diffused studio lighting, a gentle soft shadow beneath the product.
The product: a handloom cotton saree in deep indigo with bold ivory and rust checks (kattam) and a plain rust border. Presented neatly folded into a crisp rectangle with the pallu fanned out in soft, even pleats across the front.
Centred, straight on from slightly above, filling about 60% of the frame, crisp detail of the cotton weave.
No model, no mannequin, no hands, no props, no text, no watermark. Aspect ratio 4:5.
```

#### P15 · Kesari Cotton
`P15-kesari-cotton.png`
```text
Luxury e-commerce product photograph on a seamless warm light-grey studio background (#ECEAE6), soft even diffused studio lighting, a gentle soft shadow beneath the product.
The product: a soft handloom cotton saree in warm saffron with a thin maroon and gold border and small woven gold dots on the pallu. Presented neatly folded into a crisp rectangle with the pallu fanned out in soft, even pleats across the front.
Centred, straight on from slightly above, filling about 60% of the frame, crisp detail of the cotton weave.
No model, no mannequin, no hands, no props, no text, no watermark. Aspect ratio 4:5.
```

#### P16 · Pista Chanderi
`P16-pista-chanderi.png`
```text
Luxury e-commerce product photograph on a seamless warm light-grey studio background (#ECEAE6), soft even diffused studio lighting, a gentle soft shadow beneath the product.
The product: a sheer, lightweight Chanderi silk-cotton saree in soft pistachio green with small silver buttis scattered across the body and a fine silver border. Presented neatly folded into a crisp rectangle with the pallu fanned out in soft, even pleats across the front, showing its delicate transparency.
Centred, straight on from slightly above, filling about 60% of the frame, crisp fabric detail.
No model, no mannequin, no hands, no props, no text, no watermark. Aspect ratio 4:5.
```

---

## 8. Shot 5: the category films (Davaris style)

These play **full screen behind three tall columns** of white text. Keep them **abstract and close-up**: fabric only, no people, no faces. The whole frame should be interesting, because the left, centre and right each sit behind a different column.

### K0 · Resting film
`K0-resting.mp4` · Veo · 16:9 · 8 s
```text
Full-frame macro shot of a large sheet of heavy antique-gold and ivory silk brocade with a subtle woven floral damask pattern, draped over an unseen form against a soft dark background. The cloth rises and falls very slowly, like breathing, as a gentle breeze moves beneath it; soft folds roll across the whole frame from left to right, and warm light glides over the woven pattern.
Locked-off camera, no people, no hands.
Style: cinematic, ARRI Alexa 35, macro lens, 24 fps, soft warm light, deep shadows, gentle film grain. Calm and luxurious. The end should look almost like the beginning so it can loop.
No text, no logos, no watermarks. Audio: silence.
```

### K1 · Silk sarees
`K1-silk.mp4` · Veo · 16:9 · 8 s
```text
Full-frame slow-motion macro shot of rich crimson handwoven silk with a wide band of gold zari woven with paisleys, draped high over an unseen form; the heavy silk slowly lifts in a soft breeze and settles again in deep, liquid folds across the whole frame. Warm raking light slides across the folds, making the silk glow and the gold zari sparkle.
Locked-off camera, no people, no hands.
Style: cinematic, ARRI Alexa 35, macro lens, 24 fps, warm golden light, deep velvety shadows, gentle film grain, rich crimson and gold. The end should look almost like the beginning so it can loop.
No text, no logos, no watermarks. Audio: silence.
```

### K2 · Daily wear
`K2-daily-wear.mp4` · Veo · 16:9 · 8 s
```text
Full-frame macro shot of soft handloom cotton fabric in ivory with fine indigo checks and a thin rust border, hanging near a sunlit palace window; a light morning breeze makes the airy cotton billow gently and ripple across the whole frame. Soft, bright, natural morning light shines through the thin weave, showing its texture; light, fresh and calm.
Locked-off camera, no people, no hands.
Style: cinematic, ARRI Alexa 35, macro lens, 24 fps, soft natural daylight, gentle film grain, ivory, indigo and warm rust. The end should look almost like the beginning so it can loop.
No text, no logos, no watermarks. Audio: silence.
```

### K3 · Lehengas
`K3-lehenga.mp4` · Veo · 16:9 · 8 s
```text
Full-frame slow-motion macro shot of a heavily embroidered deep maroon velvet lehenga skirt panel: antique-gold zardozi flowers, tiny sequins and small mirror pieces. The wide skirt fabric swirls slowly through the frame as if the wearer is turning just out of view, catching warm candlelight; the sequins and mirrors sparkle as they pass.
Camera locked off, no faces, no visible people, only the fabric.
Style: cinematic, ARRI Alexa 35, macro lens, 24 fps, warm candlelight, deep shadows, sparkling highlights, gentle film grain, maroon and gold. The end should look almost like the beginning so it can loop.
No text, no logos, no watermarks. Audio: silence.
```

---

## 9. Shot 6: the showcase strip

Ten tall lifestyle photographs in the same royal world.
**Ratio 3:4 for all.** All share this style, already included in each prompt: luxury editorial photograph, medium-format camera, 80mm lens, warm natural light, rich natural colour, fine film grain, fictional palace or fort, no text.

#### M1 · Balcony at sunrise
`M1-balcony-sunrise.png`
```text
Luxury editorial fashion photograph. A woman in a deep emerald handwoven silk saree with a gold zari border stands on a carved stone palace balcony at sunrise, one hand resting on the balustrade, the pallu lifting gently in the breeze; a misty palace garden and domes below. Medium-format camera, 80mm lens, soft warm sunrise light, rich natural colour, fine film grain. Fictional palace, real skin texture. Aspect ratio 3:4. No text, no logo, no watermark.
```

#### M2 · Friends on the staircase
`M2-friends-staircase.png`
```text
Luxury editorial fashion photograph. Two Indian women friends in handwoven silk sarees, one in ruby red with gold border and one in royal purple with gold border, laugh together as they walk down a grand marble palace staircase with a carved banister, candid and joyful. Medium-format camera, 80mm lens, warm window light, rich natural colour, fine film grain. Fictional palace, real skin texture. Aspect ratio 3:4. No text, no logo, no watermark.
```

#### M3 · Silks on the chaise
`M3-silks-chaise.png`
```text
Luxury still-life photograph. Three handwoven silk sarees (emerald, crimson and gold tissue), neatly folded with their gold zari borders showing, rest on an emerald velvet chaise longue in a palace drawing room; a brass lamp, a small silver bowl of jasmine and tall windows with soft afternoon light behind. Medium-format camera, 80mm lens, warm natural light, rich colour, fine film grain. Aspect ratio 3:4. No text, no logo, no watermark.
```

#### M4 · Twirl in the mirror hall
`M4-mirror-twirl.png`
```text
Luxury editorial bridal photograph. In a palace mirror hall glittering with thousands of tiny mirrors and gold inlay, lit by oil lamps, a woman in a deep maroon velvet lehenga with gold zardozi embroidery twirls, the skirt spinning outward in a wide circle, the dupatta flowing, captured mid-motion with a slight motion blur at the hem. Medium-format camera, 80mm lens, warm candlelight, sparkling highlights, fine film grain. Fictional palace. Aspect ratio 3:4. No text, no logo, no watermark.
```

#### M5 · Mother and daughter
`M5-mother-daughter.png`
```text
Luxury editorial photograph. In a royal dressing room with a tall gilded mirror, a graceful mother in her fifties fastens an antique gold necklace around her daughter's neck; the daughter wears a crimson handwoven silk saree with a broad gold border and smiles softly at their reflection. Medium-format camera, 80mm lens, warm window light, rich natural colour, fine film grain, tender and candid. Fictional palace, real skin texture. Aspect ratio 3:4. No text, no logo, no watermark.
```

#### M6 · Morning tea (daily wear)
`M6-morning-tea.png`
```text
Luxury editorial lifestyle photograph. A woman in a soft ivory handloom cotton saree with a slim gold border sits on a cushioned window seat in a sunlit palace room, holding a small brass tumbler of filter coffee and reading a book; relaxed, quiet morning mood. Medium-format camera, 80mm lens, bright soft natural morning light, fresh natural colour, fine film grain. Fictional palace, real skin texture. Aspect ratio 3:4. No text, no logo, no watermark.
```

#### M7 · Bride under the fort arch
`M7-bride-fort-arch.png`
```text
Luxury editorial bridal photograph. A bride in an ivory and blush-rose lehenga with fine gold zardozi, the sheer dupatta draped over her head, stands under a tall carved sandstone archway of a fort at golden hour, glancing back over her shoulder; warm sunlight flares through the arch behind her. Medium-format camera, 80mm lens, golden-hour light, rich natural colour, fine film grain. Fictional fort, real skin texture. Aspect ratio 3:4. No text, no logo, no watermark.
```

#### M8 · Hands on the border
`M8-hands-border.png`
```text
Luxury editorial detail photograph. Close-up of a woman's hands with thin gold bangles and a gold ring, holding up the broad gold zari border of a deep emerald handwoven silk saree against a white marble palace column, the gold pattern sharp and shining in warm side light. Medium-format camera, macro lens, warm natural light, rich colour, fine film grain. Aspect ratio 3:4. No text, no logo, no watermark.
```

#### M9 · The garden courtyard
`M9-garden-courtyard.png`
```text
Luxury editorial fashion photograph. A woman in a sapphire-blue Mysore crepe silk saree with a slim gold border walks along a palace garden courtyard beside a long reflecting pool with fountains, cypress trees and carved arcades, late afternoon light; her pallu flows behind her. Medium-format camera, 80mm lens, warm natural light, rich colour, fine film grain. Fictional palace, real skin texture. Aspect ratio 3:4. No text, no logo, no watermark.
```

#### M10 · Down the grand corridor
`M10-corridor-walk.png`
```text
Luxury editorial photograph from behind. Three Indian women walk away down a grand palace corridor with chandeliers and arched doorways: one in an emerald lehenga, one in a blush-pink lehenga and one in a ruby silk saree, their skirts and pallus swaying, one turning her head to laugh with another. Medium-format camera, 80mm lens, warm chandelier and window light, rich colour, fine film grain. Fictional palace. Aspect ratio 3:4. No text, no logo, no watermark.
```

---

## 10. Sound

### A1 · Royal ambient music
For the SOUND switch.
`A1-music-royal.mp3` · Gemini music (or any music generator) · 60–90 s
```text
A slow, regal and intimate instrumental piece for a luxury Indian silk boutique, as if heard in a royal palace at dusk. Lead: a solo veena playing a gentle, unhurried melody, answered now and then by a soft bansuri flute. Underneath: a warm tanpura drone, very soft santoor shimmers, and a light, distant frame drum like a slow heartbeat. Around 60 BPM, calm and elegant, never dramatic or busy. No vocals, no lyrics, no modern beats. Clean, warm, high-quality recording. The ending should flow naturally back into the beginning so it can loop seamlessly.
```

---

## Checklist

| Group | Files |
|---|---|
| Logo | L1, L2, L3 |
| Opening | O1, O2 (images) · O3, O4 (videos) |
| Muse (optional) | R1 |
| Royal films | H1, H2, H3, H4 |
| Story paintings | S1–S10 · cut-outs C1, C2, C3 |
| Story photos | S11, S12, S13 |
| Story backdrop | B1 |
| Edit films | V1, V2 |
| Products | P1–P6 silk · P7–P12 lehenga · P13–P16 daily wear (optional) |
| Category films | K0, K1, K2, K3 |
| Showcase | M1–M10 |
| Music | A1 |

**Totals:** 48 images (+1 optional muse) · 12 videos · 1 music track
