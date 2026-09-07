"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart, type CartLine } from "@/context/CartContext";
import { HoverScale } from "@/components/motion/HoverScale";
import { useDialogA11y } from "@/components/useDialogA11y";

export function CartButton() {
  const { itemCount, openCart } = useCart();
  return (
    <button
      type="button"
      onClick={openCart}
      className="flex items-center gap-2 text-sm text-foreground/80 transition-colors hover:text-gold"
      aria-label="Open bag"
    >
      <span className="tracking-wide-xl text-xs uppercase">Bag</span>
      <span className="flex h-5 w-5 items-center justify-center rounded-full border border-gold/40 text-[11px] text-gold">
        {itemCount}
      </span>
    </button>
  );
}

/**
 * Falls back to the product's swatch gradient the same way the collection cards do,
 * so a piece still awaiting photography doesn't leave an empty hole in the bag.
 */
export function CartThumbnail({ line, className }: { line: CartLine; className?: string }) {
  const box = `overflow-hidden border border-hairline ${className ?? "h-20 w-16"}`;

  if (line.image) {
    return (
      <div className={`relative ${box}`}>
        <Image src={line.image} alt="" fill sizes="64px" className="object-cover" />
      </div>
    );
  }

  return (
    <div
      className={box}
      style={{
        backgroundImage: `linear-gradient(135deg, ${line.swatch?.[0] ?? "#1b2350"}, ${
          line.swatch?.[1] ?? "#c96a3a"
        })`,
      }}
    />
  );
}

export function CartDrawer() {
  const { lines, isOpen, closeCart, removeLine, setLineQuantity, subtotal } = useCart();
  const panelRef = useRef<HTMLElement>(null);
  useDialogA11y(panelRef, isOpen, closeCart);

  return (
    <div
      className={`fixed inset-0 z-50 transition-[visibility] ${
        isOpen ? "visible" : "invisible delay-300"
      }`}
      aria-hidden={!isOpen}
    >
      <div
        onClick={closeCart}
        className={`absolute inset-0 bg-black/60 transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0"
        }`}
      />
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal={isOpen}
        aria-label="Shopping bag"
        className={`absolute right-0 top-0 flex h-full w-full max-w-sm flex-col border-l border-hairline bg-surface transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-6 py-5">
          <h2 className="font-serif text-lg tracking-wide-xl text-gold">
            YOUR BAG
          </h2>
          <button
            type="button"
            onClick={closeCart}
            className="text-sm text-muted hover:text-gold"
            aria-label="Close bag"
          >
            Close
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {lines.length === 0 ? (
            <p className="text-sm text-muted">Your bag is currently empty.</p>
          ) : (
            <ul className="space-y-6">
              {lines.map((line) => (
                <li key={`${line.slug}-${line.size}`} className="flex items-start gap-4">
                  <Link
                    href={`/collection/${line.slug}`}
                    onClick={closeCart}
                    className="shrink-0"
                    aria-label={`View ${line.name}`}
                  >
                    <CartThumbnail line={line} />
                  </Link>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm text-foreground">{line.name}</p>
                      <p className="shrink-0 text-sm text-gold">
                        £{(line.price * line.quantity).toFixed(2)}
                      </p>
                    </div>
                    <p className="mt-1 text-xs text-muted">Size: {line.size}</p>

                    <div className="mt-3 flex items-center gap-3">
                      <div className="flex items-center border border-hairline">
                        <button
                          type="button"
                          onClick={() => setLineQuantity(line.slug, line.size, line.quantity - 1)}
                          disabled={line.quantity <= 1}
                          aria-label={`Decrease quantity of ${line.name}`}
                          className="px-2.5 py-1 text-sm text-muted transition-colors hover:text-gold disabled:opacity-30 disabled:hover:text-muted"
                        >
                          −
                        </button>
                        <span
                          aria-live="polite"
                          className="min-w-7 text-center text-xs text-foreground"
                        >
                          {line.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => setLineQuantity(line.slug, line.size, line.quantity + 1)}
                          disabled={line.quantity >= 99}
                          aria-label={`Increase quantity of ${line.name}`}
                          className="px-2.5 py-1 text-sm text-muted transition-colors hover:text-gold disabled:opacity-30 disabled:hover:text-muted"
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeLine(line.slug, line.size)}
                        className="text-xs text-muted underline underline-offset-2 hover:text-gold"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="border-t border-hairline px-6 py-6">
          <div className="mb-4 flex items-center justify-between text-sm">
            <span className="text-muted">Subtotal</span>
            <span className="text-gold">£{subtotal.toFixed(2)}</span>
          </div>
          <HoverScale className="block" disabled={lines.length === 0}>
            <Link
              href="/checkout"
              onClick={closeCart}
              className={`block w-full border border-gold px-6 py-3 text-center text-xs tracking-wide-xl uppercase text-gold transition-colors hover:bg-gold hover:text-background ${
                lines.length === 0 ? "pointer-events-none opacity-40" : ""
              }`}
            >
              Proceed to Checkout
            </Link>
          </HoverScale>
        </div>
      </aside>
    </div>
  );
}
