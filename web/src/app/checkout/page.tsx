import type { Metadata } from "next";
import Footer from "@/frontend/components/chrome/Footer";
import CheckoutView from "@/frontend/components/checkout/CheckoutView";

export const metadata: Metadata = { title: "Checkout", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <>
      <CheckoutView />
      <Footer />
    </>
  );
}
