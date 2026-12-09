import SilkOpening from "@/components/opening/SilkOpening";
import Hero from "@/components/home/Hero";
import Manifesto from "@/components/home/Manifesto";
import WeaveWorld from "@/components/home/WeaveWorld";
import FestivalFinder from "@/components/home/FestivalFinder";
import Footer from "@/components/chrome/Footer";
import Heirloom from "@/components/culture/Heirloom";
import KolamDivider from "@/components/culture/KolamDivider";
import ColourLanguage from "@/components/culture/ColourLanguage";
import Motifs from "@/components/culture/Motifs";
import WeaversHands from "@/components/culture/WeaversHands";
import SareeFinder from "@/components/culture/SareeFinder";
import { WEAVES } from "@/lib/catalog";

/**
 * The journey, paced like a film: threshold → the four lands (index, then each world)
 * → why it matters (heirloom) → the edit for your occasion → what colour and motif
 * mean → the hands that weave → a gentle hand choosing. Dark cinematic chapters
 * alternate with ivory "pages" so the eye can rest; product photos appear only
 * where a choice is being made.
 */
export default function Home() {
  return (
    <>
      <SilkOpening />
      <main>
        <Hero />
        <Manifesto />
        {WEAVES.map((w, i) => (
          <WeaveWorld key={w.id} id={w.id} index={i} />
        ))}
        <Heirloom />
        <FestivalFinder />
        <ColourLanguage />
        <Motifs />
        <WeaversHands />
        <KolamDivider bg="#140a05" />
        <SareeFinder />
      </main>
      <Footer />
    </>
  );
}
