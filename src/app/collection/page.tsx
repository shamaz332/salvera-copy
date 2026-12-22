import type { Metadata } from "next";
import Link from "next/link";
import { getProducts, isProductCategory, PRODUCT_CATEGORIES, PRODUCT_CATEGORY_LABELS } from "@/lib/products";
import { ProductCard } from "@/components/ProductCard";
import { Reveal } from "@/components/motion/Reveal";

export const metadata: Metadata = {
  title: "The Collection — SALVÉRA",
  description:
    "The Heritage Élan Collection — signature embroidered jackets and coats.",
};

export default async function CollectionPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category: raw } = await searchParams;
  const active = isProductCategory(raw) ? raw : undefined;

  const all = await getProducts();
  const products = active ? all.filter((product) => product.category === active) : all;

  const heading = active ? PRODUCT_CATEGORY_LABELS[active].toUpperCase() : "THE COLLECTION";
  const subheading = active
    ? `${PRODUCT_CATEGORY_LABELS[active]} — Heritage Élan pieces.`
    : "The Heritage Élan Collection — signature embroidered pieces.";

  return (
    <div className="px-6 py-16 md:px-10 md:py-20">
      <div className="mx-auto max-w-6xl">
        <Reveal className="mx-auto max-w-xl text-center">
          <h1 className="font-serif text-4xl tracking-wide-xl text-gold md:text-5xl">
            {heading}
          </h1>
          <p className="mt-4 text-sm text-muted">{subheading}</p>
        </Reveal>

        <nav
          aria-label="Filter by category"
          className="mt-10 flex flex-wrap items-center justify-center gap-2"
        >
          <CategoryTab href="/collection" label="All" active={!active} />
          {PRODUCT_CATEGORIES.map((value) => (
            <CategoryTab
              key={value}
              href={`/collection?category=${value}`}
              label={PRODUCT_CATEGORY_LABELS[value]}
              active={active === value}
            />
          ))}
        </nav>

        {products.length === 0 ? (
          <p className="mt-16 text-center text-sm text-muted">
            No pieces in this category yet — check back soon.
          </p>
        ) : (
          <div className="mt-12 grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-3">
            {products.map((product, i) => (
              <Reveal key={product.slug} delay={(i % 6) * 0.09}>
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function CategoryTab({
  href,
  label,
  active,
}: {
  href: string;
  label: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`min-h-9 border px-4 py-2 text-xs tracking-wide-xl uppercase transition-colors ${
        active
          ? "border-gold bg-gold text-background"
          : "border-hairline text-foreground/80 hover:border-gold hover:text-gold"
      }`}
    >
      {label}
    </Link>
  );
}
