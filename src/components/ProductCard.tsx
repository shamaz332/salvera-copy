"use client";

import { useState } from "react";
import { ProductImage } from "./ProductMedia";
import Link from "next/link";
import type { Product } from "@/lib/products";

export function ProductCard({ product }: { product: Product }) {
  const images = product.images;
  const [active, setActive] = useState(0);
  const [hovering, setHovering] = useState(false);

  // Hovering a card with more than one shot previews the second, unless a dot
  // has already picked a specific view.
  const shownIndex = active === 0 && hovering && images.length > 1 ? 1 : active;

  return (
    <div
      className="group relative"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
    >
      <Link href={`/collection/${product.slug}`} className="block">
        <div className="relative aspect-3/4 overflow-hidden">
          {images.length > 0 ? (
            // Every shot stays mounted and crossfades, so switching never waits on a fetch.
            images.map((src, i) => (
              <ProductImage
                key={src}
                src={src}
                alt={i === 0 ? product.name : ""}
                fill
                sizes="(min-width: 768px) 33vw, 50vw"
                className={`object-cover transition-[opacity,transform] duration-500 group-hover:scale-105 ${
                  i === shownIndex ? "opacity-100" : "opacity-0"
                }`}
              />
            ))
          ) : (
            <div
              className="flex h-full items-end justify-center p-4"
              style={{
                backgroundImage: `linear-gradient(165deg, ${product.swatch[0]}, ${product.swatch[1]})`,
              }}
            >
              <span className="pb-2 text-center text-[10px] tracking-wide-xl uppercase text-white/60">
                Photography Pending
              </span>
            </div>
          )}
          <span className="absolute left-3 top-3 max-w-[calc(100%-1.5rem)] truncate text-[10px] tracking-wide-xl uppercase text-white/70">
            {product.sku}
          </span>
        </div>
        <div className="mt-4 flex items-baseline justify-between">
          <h3 className="text-sm text-foreground transition-colors group-hover:text-gold">
            {product.name}
          </h3>
          <span className="text-sm text-gold">£{product.price}</span>
        </div>
      </Link>

      {/* Outside the link (a button can't sit inside an <a>), overlaid on the
          photo's bottom edge. The strip itself ignores pointer events so the
          rest of the photo still clicks through to the product. */}
      {images.length > 1 && (
        <div className="pointer-events-none absolute inset-x-0 top-0 flex aspect-3/4 items-end justify-center gap-1 pb-2">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              aria-label={`Show view ${i + 1} of ${images.length} of ${product.name}`}
              aria-pressed={i === shownIndex}
              onClick={() => setActive(i)}
              className="pointer-events-auto flex h-6 w-5 items-center justify-center"
            >
              <span
                className={`block h-1.5 w-1.5 rounded-full transition-colors ${
                  i === shownIndex ? "bg-white" : "bg-white/45"
                }`}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
