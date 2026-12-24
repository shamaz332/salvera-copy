"use client";

import { useState } from "react";
import { ProductImage } from "./ProductMedia";
import { motion } from "motion/react";
import type { Product } from "@/lib/products";
import { useCart } from "@/context/CartContext";
import { Reveal } from "@/components/motion/Reveal";
import { HoverScale } from "@/components/motion/HoverScale";

export function ProductDetail({ product }: { product: Product }) {
  const [size, setSize] = useState(product.sizes[0]);
  const [justAdded, setJustAdded] = useState(false);
  const [activeImage, setActiveImage] = useState(0);
  const { addLine } = useCart();

  const media = product.media;
  const shown = media[activeImage] ?? media[0];

  const handleAdd = () => {
    addLine({
      slug: product.slug,
      name: product.name,
      price: product.price,
      size,
      image: product.image,
      swatch: product.swatch,
    });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 2000);
  };

  return (
    <div className="grid gap-12 md:grid-cols-2 md:gap-16">
      <div>
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="relative aspect-3/4 overflow-hidden"
        >
          {shown ? (
            shown.kind === "video" ? (
              <video
                key={shown.url}
                src={shown.url}
                controls
                playsInline
                preload="metadata"
                className="h-full w-full bg-black object-cover"
              />
            ) : (
              <ProductImage
                key={shown.url}
                src={shown.url}
                alt={
                  media.length > 1
                    ? `${product.name} — view ${activeImage + 1} of ${media.length}`
                    : product.name
                }
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                preload
                className="object-cover"
              />
            )
          ) : (
            <div
              className="flex h-full items-end justify-center p-4"
              style={{
                backgroundImage: `linear-gradient(165deg, ${product.swatch[0]}, ${product.swatch[1]})`,
              }}
            >
              <span className="pb-4 text-center text-[10px] tracking-wide-xl uppercase text-white/60">
                Photography Pending
              </span>
            </div>
          )}
          <span className="absolute left-4 top-4 max-w-[calc(100%-2rem)] truncate text-[10px] tracking-wide-xl uppercase text-white/70">
            {product.sku}
          </span>
        </motion.div>

        {/* Only a gallery once there's more than one shot — a single-image product
            keeps the page exactly as it was. */}
        {media.length > 1 && (
          <div className="mt-3 grid grid-cols-5 gap-3">
            {media.map((entry, i) => (
              <button
                key={entry.url}
                type="button"
                onClick={() => setActiveImage(i)}
                aria-label={`Show view ${i + 1} of ${media.length}`}
                aria-current={i === activeImage}
                className={`relative aspect-3/4 overflow-hidden border transition-colors ${
                  i === activeImage
                    ? "border-gold"
                    : "border-hairline hover:border-gold/60"
                }`}
              >
                {entry.kind === "video" ? (
                  <>
                    <video
                      src={entry.url}
                      muted
                      playsInline
                      preload="metadata"
                      className={`h-full w-full bg-black object-cover transition-opacity ${
                        i === activeImage ? "opacity-100" : "opacity-70 hover:opacity-100"
                      }`}
                    />
                    <span
                      aria-hidden
                      className="absolute inset-0 flex items-center justify-center bg-black/25"
                    >
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white">
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 12 12"
                          fill="currentColor"
                          aria-hidden
                        >
                          <path d="M3 1.5v9l7-4.5-7-4.5z" />
                        </svg>
                      </span>
                    </span>
                  </>
                ) : (
                  <ProductImage
                    src={entry.url}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 10vw, 20vw"
                    className={`object-cover transition-opacity ${
                      i === activeImage ? "opacity-100" : "opacity-70 hover:opacity-100"
                    }`}
                  />
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      <div>
        <Reveal delay={0.08}>
          <p className="text-xs tracking-wide-xl uppercase text-muted">
            {product.sku}
          </p>
          <h1 className="mt-2 font-serif text-3xl text-gold md:text-4xl">
            {product.name}
          </h1>
          <p className="mt-3 text-lg text-foreground/90">£{product.price}</p>
        </Reveal>

        <Reveal delay={0.16}>
          <p className="mt-6 max-w-md text-sm leading-relaxed text-muted">
            {product.description}
          </p>
        </Reveal>

        <Reveal delay={0.24}>
          <div className="mt-8">
            <p className="text-xs tracking-wide-xl uppercase text-foreground/80">
              Size
            </p>
            <div className="mt-3 flex gap-2">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSize(s)}
                  className={`min-h-11 border px-4 py-2 text-xs tracking-wide-xl uppercase transition-colors ${
                    size === s
                      ? "border-gold bg-gold text-background"
                      : "border-hairline text-foreground/80 hover:border-gold hover:text-gold"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.32}>
          <HoverScale className="mt-9 inline-block w-full sm:w-auto">
            <button
              type="button"
              onClick={handleAdd}
              className="w-full border border-gold bg-gold px-8 py-3.5 text-xs tracking-wide-xl uppercase text-background transition-opacity hover:opacity-90 sm:w-auto"
            >
              {justAdded ? "Added to Bag" : "Add to Bag"}
            </button>
          </HoverScale>

          <p className="mt-4 text-xs text-muted">
            Made to order. Sizes: Small / Medium / Large.
          </p>
        </Reveal>
      </div>
    </div>
  );
}
