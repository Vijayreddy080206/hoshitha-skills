import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Anek_Devanagari, Anek_Kannada, Anek_Malayalam, Anek_Tamil, Anek_Telugu, Bodoni_Moda, EB_Garamond, Jost } from "next/font/google";
import "@/frontend/styles/globals.css";
import Providers from "@/frontend/providers/Providers";
import Chrome from "@/frontend/components/chrome/Chrome";
import { OPENING_GATE_SCRIPT } from "@/shared/opening";

/*
 * The type of the house (see "Typography" in ARCHITECTURE.md for the reasons):
 *  - Bodoni Moda — the display face. Bodoni was printer to the royal court of Parma; this
 *    digital cut has an optical-size axis, so its hairlines thicken at smaller sizes.
 *    Headlines only, never reading text.
 *  - EB Garamond — the reading serif (descriptions, the story, quotes): a Garamond drawn for
 *    text on screens, sturdier than the display-only Cormorant it replaces.
 *  - Jost — labels, buttons and small print, in the geometric Futura tradition of the great
 *    fashion houses.
 *  - Anek (Ek Type, Mumbai) — Tamil, Telugu, Kannada, Malayalam and Hindi in one family drawn
 *    to match across scripts. Each loads only when its script is on the page.
 */
const bodoni = Bodoni_Moda({ variable: "--font-bodoni", subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"] });
const garamond = EB_Garamond({ variable: "--font-garamond", subsets: ["latin"], style: ["normal", "italic"] });
const jost = Jost({ variable: "--font-jost", subsets: ["latin"] });
const tamil = Anek_Tamil({ variable: "--font-tamil", subsets: ["tamil"], preload: false });
const telugu = Anek_Telugu({ variable: "--font-telugu", subsets: ["telugu"], preload: false });
const kannada = Anek_Kannada({ variable: "--font-kannada", subsets: ["kannada"], preload: false });
const malayalam = Anek_Malayalam({ variable: "--font-malayalam", subsets: ["malayalam"], preload: false });
const devanagari = Anek_Devanagari({ variable: "--font-devanagari", subsets: ["devanagari"], preload: false });

export const metadata: Metadata = {
  title: {
    default: "Hoshitha Boutique — Silk Sarees & Bridal Lehengas Fit for a Queen",
    template: "%s · Hoshitha Boutique",
  },
  description:
    "Handwoven Kanchipuram, Dharmavaram and Mysore silk sarees, daily handloom wear and bridal lehengas — chosen by hand and delivered across India.",
};

export const viewport: Viewport = {
  themeColor: "#0b0907",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const fonts = [bodoni, garamond, jost, tamil, telugu, kannada, malayalam, devanagari].map((f) => f.variable).join(" ");
  return (
    <html lang="en" data-lang="en" className={fonts} suppressHydrationWarning>
      <head>
        {/* browser extensions (popup blockers and the like) often slip their own script in here; that is not ours to report */}
        <script dangerouslySetInnerHTML={{ __html: OPENING_GATE_SCRIPT }} suppressHydrationWarning />
      </head>
      <body>
        <Providers>
          {/* the header and bag read the address; on dynamic pages they stream in instead of holding the page */}
          <Suspense fallback={null}>
            <Chrome />
          </Suspense>
          {children}
        </Providers>
      </body>
    </html>
  );
}
