"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import type { Product } from "@/lib/products";
import { useCart } from "@/context/CartContext";
import { Reveal } from "@/components/motion/Reveal";
import { HoverScale } from "@/components/motion/HoverScale";

export function ProductDetail({ product }: { product: Product }) {
  const [size, setSize] = useState(product.sizes[0]);
  const [justAdded, setJustAdded] = useState(false);
  const { addLine } = useCart();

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
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="relative aspect-3/4 overflow-hidden"
      >
        {product.image ? (
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            preload
            className="object-cover"
          />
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
