import RoyalOpening from "@/frontend/components/home/RoyalOpening";
import RoyalFilm from "@/frontend/components/home/RoyalFilm";
import Story from "@/frontend/components/home/Story";
import Edit from "@/frontend/components/home/Edit";
import Categories from "@/frontend/components/home/Categories";
import Showcase from "@/frontend/components/home/Showcase";
import Footer from "@/frontend/components/chrome/Footer";

/**
 * The royal home page: the silk opening (once per visit), then six shots —
 * the film, the story, the silk edit, the lehenga edit, the three houses, the moments.
 */
export default function Home() {
  return (
    <>
      <RoyalOpening />
      <main>
        <RoyalFilm />
        <Story />
        <Edit category="silk" title="The Silk Collection" film="V1" filmTitle="Discover the Silk Collection" />
        <Edit category="lehenga" title="The Lehenga Collection" film="V2" filmTitle="Discover the Lehenga Collection" mirrored />
        <Categories />
        <Showcase />
      </main>
      <Footer />
    </>
  );
}
