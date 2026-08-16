import type { Metadata } from "next";
import { getProducts } from "@/lib/products";
import { ProductCard } from "@/components/ProductCard";
import { Reveal } from "@/components/motion/Reveal";

export const metadata: Metadata = {
  title: "The Collection — SALVÉRA",
  description:
    "The Heritage Élan Collection — signature embroidered jackets and coats, designed and styled in London.",
};

export default async function CollectionPage() {
  const products = await getProducts();

  return (
    <div className="px-6 py-16 md:px-10 md:py-20">
      <div className="mx-auto max-w-6xl">
        <Reveal className="mx-auto max-w-xl text-center">
          <h1 className="font-serif text-4xl tracking-wide-xl text-gold md:text-5xl">
            THE COLLECTION
          </h1>
          <p className="mt-4 text-sm text-muted">
            The Heritage Élan Collection — signature embroidered pieces,
            designed and styled in London.
          </p>
        </Reveal>

        <div className="mt-14 grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-3">
          {products.map((product, i) => (
            <Reveal key={product.slug} delay={(i % 6) * 0.09}>
              <ProductCard product={product} />
            </Reveal>
          ))}
        </div>
      </div>
    </div>
  );
}
