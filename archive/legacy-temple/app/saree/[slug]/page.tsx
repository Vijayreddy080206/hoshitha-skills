import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PRODUCTS, productBySlug, weaveById } from "@/lib/catalog";
import ProductExperience from "@/components/product/ProductExperience";
import Footer from "@/components/chrome/Footer";

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/saree/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = productBySlug(slug);
  if (!p) return {};
  return { title: `${p.name} — ${weaveById(p.weave).name} Saree`, description: p.blurb };
}

async function Product({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!productBySlug(slug)) notFound();
  return <ProductExperience slug={slug} />;
}

export default function SareePage({ params }: PageProps<"/saree/[slug]">) {
  // URL data is read inside Suspense so every saree link shares one instant shell;
  // the silk curtain covers the moment it streams in.
  return (
    <>
      <Suspense fallback={<div className="min-h-screen bg-[#140a05]" />}>
        <Product params={params} />
      </Suspense>
      <Footer />
    </>
  );
}
