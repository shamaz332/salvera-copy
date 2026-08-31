import { NextResponse } from "next/server";
import { isStripeConfigured, getStripeClient } from "@/lib/stripe";
import { getProducts } from "@/lib/products";
import { SITE_URL } from "@/lib/seo";
import type { CartLine } from "@/context/CartContext";

type SessionPayload = {
  orderNumber: string;
  lines: CartLine[];
  customerEmail: string;
};

function isValidPayload(body: unknown): body is SessionPayload {
  if (!body || typeof body !== "object") return false;
  const { orderNumber, lines, customerEmail } = body as Partial<SessionPayload>;

  return (
    typeof orderNumber === "string" &&
    Boolean(orderNumber.trim()) &&
    typeof customerEmail === "string" &&
    Boolean(customerEmail.trim()) &&
    Array.isArray(lines) &&
    lines.length > 0 &&
    lines.every(
      (l) =>
        l &&
        typeof l.slug === "string" &&
        typeof l.size === "string" &&
        Number.isInteger(l.quantity) &&
        l.quantity > 0
    )
  );
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);

  if (!isValidPayload(body)) {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  if (!isStripeConfigured()) {
    return NextResponse.json({ configured: false });
  }

  try {
    const lineItems: {
      price_data: { currency: string; unit_amount: number; product_data: { name: string } };
      quantity: number;
    }[] = [];

    // Never trust `line.price` from the client (cart state lives in localStorage and
    // is tamperable) — re-derive the current price from Contentful for each line.
    const products = await getProducts();
    for (const line of body.lines) {
      const product = products.find((p) => p.slug === line.slug);
      if (!product) {
        return NextResponse.json(
          {
            configured: true,
            error: `"${line.name}" is no longer available. Please review your bag and try again.`,
          },
          { status: 400 }
        );
      }
      lineItems.push({
        price_data: {
          currency: "gbp",
          unit_amount: Math.round(product.price * 100),
          product_data: { name: `${product.name} (${line.size})` },
        },
        quantity: line.quantity,
      });
    }

    const stripe = getStripeClient();
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: lineItems,
      success_url: `${SITE_URL}/checkout?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${SITE_URL}/checkout?cancelled=1`,
      client_reference_id: body.orderNumber,
      customer_email: body.customerEmail,
      metadata: { orderNumber: body.orderNumber },
      // Explicit receipt_email guarantees Stripe emails the customer a payment
      // receipt in live mode, independent of the account's email settings toggle.
      // (Stripe never sends real receipt emails in test mode — that's by design.)
      payment_intent_data: { receipt_email: body.customerEmail },
    });

    return NextResponse.json({ configured: true, url: session.url });
  } catch (err) {
    console.error("Failed to create Stripe Checkout Session", err);
    return NextResponse.json(
      { configured: true, error: "Could not start payment. Please try again or contact us directly." },
      { status: 502 }
    );
  }
}
