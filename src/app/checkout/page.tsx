"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { Reveal } from "@/components/motion/Reveal";
import { HoverScale } from "@/components/motion/HoverScale";

type Status = "idle" | "submitting" | "error";

const inputClassName =
  "mt-2 w-full border border-hairline bg-transparent px-4 py-2.5 text-sm text-foreground focus:border-gold focus:outline-none";
const labelClassName = "text-xs tracking-wide-xl uppercase text-foreground/80";

// Widely-used permissive UK postcode pattern (gov.uk).
const UK_POSTCODE_PATTERN =
  "^[A-Za-z]{1,2}[0-9][A-Za-z0-9]?\\s*[0-9][A-Za-z]{2}$";

export default function CheckoutPage() {
  const { lines, subtotal, clearCart } = useCart();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [city, setCity] = useState("");
  const [county, setCounty] = useState("");
  const [postcode, setPostcode] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("submitting");
    setError(null);

    const address = [
      addressLine1.trim(),
      addressLine2.trim(),
      city.trim(),
      county.trim(),
      postcode.trim().toUpperCase(),
    ]
      .filter(Boolean)
      .join("\n");

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: { name, email, address },
          lines,
          subtotal,
        }),
      });

      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(body?.error ?? "Something went wrong placing your order.");
      }

      setOrderNumber(body.orderNumber);
      clearCart();
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  };

  if (orderNumber) {
    return (
      <div className="px-6 py-16 md:px-10 md:py-20">
        <div className="mx-auto max-w-xl text-center">
          <Reveal>
            <h1 className="font-serif text-4xl tracking-wide-xl text-gold md:text-5xl">
              ORDER RECEIVED
            </h1>
            <p className="mt-6 text-sm text-muted">
              Thank you — your order{" "}
              <span className="text-gold">{orderNumber}</span> has been
              recorded.
            </p>

            <div className="mt-10 border border-gold/40 bg-surface p-5 text-sm leading-relaxed text-muted">
              Secure payment isn&rsquo;t connected yet — this site needs a
              payment provider (Stripe is the standard choice for UK
              businesses) linked to Salvéra&rsquo;s own merchant account
              before real orders can be taken. We&rsquo;ll be in touch to
              confirm payment and delivery.
            </div>

            <HoverScale className="mt-9 inline-block">
              <Link
                href="/collection"
                className="inline-block border border-gold px-8 py-3 text-xs tracking-wide-xl uppercase text-gold transition-colors hover:bg-gold hover:text-background"
              >
                Continue Browsing
              </Link>
            </HoverScale>
          </Reveal>
        </div>
      </div>
    );
  }

  return (
    <div className="px-6 py-16 md:px-10 md:py-20">
      <div className="mx-auto max-w-xl text-center">
        <h1 className="font-serif text-4xl tracking-wide-xl text-gold md:text-5xl">
          CHECKOUT
        </h1>

        {lines.length === 0 ? (
          <p className="mt-6 text-sm text-muted">
            Your bag is empty.{" "}
            <Link href="/collection" className="text-gold underline underline-offset-4">
              Browse the collection
            </Link>
            .
          </p>
        ) : (
          <>
            <ul className="mt-10 space-y-3 text-left">
              {lines.map((line) => (
                <li
                  key={`${line.slug}-${line.size}`}
                  className="flex justify-between border-b border-hairline pb-3 text-sm"
                >
                  <span className="text-foreground/90">
                    {line.name} ({line.size}) × {line.quantity}
                  </span>
                  <span className="text-gold">
                    £{(line.price * line.quantity).toFixed(2)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex justify-between text-sm">
              <span className="text-muted">Subtotal</span>
              <span className="text-gold">£{subtotal.toFixed(2)}</span>
            </div>

            <form onSubmit={handleSubmit} className="mt-10 space-y-5 text-left">
              <div>
                <label className={labelClassName} htmlFor="name">
                  Full Name
                </label>
                <input
                  id="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputClassName}
                />
              </div>
              <div>
                <label className={labelClassName} htmlFor="email">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClassName}
                />
              </div>
              <div>
                <label className={labelClassName} htmlFor="addressLine1">
                  Address Line 1
                </label>
                <input
                  id="addressLine1"
                  required
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                  className={inputClassName}
                />
              </div>
              <div>
                <label className={labelClassName} htmlFor="addressLine2">
                  Address Line 2 (optional)
                </label>
                <input
                  id="addressLine2"
                  value={addressLine2}
                  onChange={(e) => setAddressLine2(e.target.value)}
                  className={inputClassName}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClassName} htmlFor="city">
                    Town / City
                  </label>
                  <input
                    id="city"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className={inputClassName}
                  />
                </div>
                <div>
                  <label className={labelClassName} htmlFor="county">
                    County (optional)
                  </label>
                  <input
                    id="county"
                    value={county}
                    onChange={(e) => setCounty(e.target.value)}
                    className={inputClassName}
                  />
                </div>
              </div>
              <div>
                <label className={labelClassName} htmlFor="postcode">
                  Postcode
                </label>
                <input
                  id="postcode"
                  required
                  pattern={UK_POSTCODE_PATTERN}
                  title="Enter a valid UK postcode, e.g. SW1A 1AA"
                  value={postcode}
                  onChange={(e) => setPostcode(e.target.value)}
                  className={`${inputClassName} sm:max-w-40`}
                />
              </div>

              {status === "error" && (
                <p className="text-xs text-red-400">{error}</p>
              )}

              <HoverScale className="block w-full">
                <button
                  type="submit"
                  disabled={status === "submitting"}
                  className="w-full border border-gold bg-gold px-9 py-3.5 text-xs tracking-wide-xl uppercase text-background transition-opacity hover:opacity-90 disabled:opacity-50"
                >
                  {status === "submitting" ? "Placing Order…" : "Place Order"}
                </button>
              </HoverScale>

              <p className="text-xs text-muted">
                Made to order. Payment is arranged after order confirmation.
              </p>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
