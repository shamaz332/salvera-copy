import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/products";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link href={`/collection/${product.slug}`} className="group block">
      <div className="relative aspect-3/4 overflow-hidden">
        {product.image ? (
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(min-width: 768px) 33vw, 50vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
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
  );
}
