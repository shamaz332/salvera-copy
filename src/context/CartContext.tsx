"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type CartLine = {
  slug: string;
  name: string;
  price: number;
  size: string;
  quantity: number;
  // Both optional: bags saved before thumbnails existed are still in localStorage,
  // so the drawer has to render fine without either.
  image?: string;
  swatch?: readonly [string, string];
};

/** Guards against a hand-edited localStorage value or a stray click sending quantity somewhere silly. */
const MIN_QUANTITY = 1;
const MAX_QUANTITY = 99;

type CartContextValue = {
  lines: CartLine[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addLine: (line: Omit<CartLine, "quantity">) => void;
  removeLine: (slug: string, size: string) => void;
  setLineQuantity: (slug: string, size: string, quantity: number) => void;
  clearCart: () => void;
  itemCount: number;
  subtotal: number;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "salvera-cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) setLines(JSON.parse(stored));
    } catch {
      // ignore malformed/unavailable storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines, hydrated]);

  const addLine: CartContextValue["addLine"] = (line) => {
    setLines((prev) => {
      const existing = prev.find(
        (item) => item.slug === line.slug && item.size === line.size
      );
      if (existing) {
        return prev.map((item) =>
          item === existing ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...line, quantity: 1 }];
    });
    setIsOpen(true);
  };

  const removeLine: CartContextValue["removeLine"] = (slug, size) => {
    setLines((prev) =>
      prev.filter((item) => !(item.slug === slug && item.size === size))
    );
  };

  const setLineQuantity: CartContextValue["setLineQuantity"] = (slug, size, quantity) => {
    const clamped = Math.min(MAX_QUANTITY, Math.max(MIN_QUANTITY, Math.round(quantity)));
    setLines((prev) =>
      prev.map((item) =>
        item.slug === slug && item.size === size ? { ...item, quantity: clamped } : item
      )
    );
  };

  const clearCart = () => setLines([]);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const itemCount = useMemo(
    () => lines.reduce((sum, line) => sum + line.quantity, 0),
    [lines]
  );
  const subtotal = useMemo(
    () => lines.reduce((sum, line) => sum + line.quantity * line.price, 0),
    [lines]
  );

  return (
    <CartContext.Provider
      value={{
        lines,
        isOpen,
        openCart,
        closeCart,
        addLine,
        removeLine,
        setLineQuantity,
        clearCart,
        itemCount,
        subtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
