import { NextResponse } from "next/server";
import { getManagementClient } from "@/lib/contentful";
import { getProducts } from "@/lib/products";

type LineRequest = { slug: string; size: string; quantity: number };

type OrderPayload = {
  customer: { name: string; email: string; address: string };
  lines: LineRequest[];
};

function isValidPayload(body: unknown): body is OrderPayload {
  if (!body || typeof body !== "object") return false;
  const { customer, lines } = body as Partial<OrderPayload>;

  if (
    !customer ||
    typeof customer.name !== "string" ||
    !customer.name.trim() ||
    typeof customer.email !== "string" ||
    !customer.email.trim() ||
    typeof customer.address !== "string" ||
    !customer.address.trim()
  ) {
    return false;
  }

  return (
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
    return NextResponse.json({ error: "Invalid order payload." }, { status: 400 });
  }

  const orderNumber = `SV-${Date.now().toString(36).toUpperCase()}`;

  try {
    // Never trust `name`/`price`/`subtotal` from the client — re-derive them from
    // Contentful, the same way /api/stripe/checkout-session does for the actual charge,
    // so the order record on file can't be misrepresented by a tampered request.
    const products = await getProducts();
    const items: { slug: string; name: string; price: number; size: string; quantity: number }[] = [];
    for (const line of body.lines) {
      const product = products.find((p) => p.slug === line.slug);
      if (!product) {
        return NextResponse.json(
          { error: `One of the items in your bag is no longer available. Please review your bag and try again.` },
          { status: 400 }
        );
      }
      items.push({
        slug: product.slug,
        name: product.name,
        price: product.price,
        size: line.size,
        quantity: line.quantity,
      });
    }
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const client = getManagementClient();
    const entry = await client.entry.create(
      { contentTypeId: "order" },
      {
        fields: {
          orderNumber: { "en-US": orderNumber },
          customerName: { "en-US": body.customer.name },
          customerEmail: { "en-US": body.customer.email },
          shippingAddress: { "en-US": body.customer.address },
          items: { "en-US": items },
          subtotal: { "en-US": subtotal },
          status: { "en-US": "new" },
          paymentStatus: { "en-US": "unpaid" },
          placedAt: { "en-US": new Date().toISOString() },
        },
      }
    );
    await client.entry.publish({ entryId: entry.sys.id }, entry);
  } catch (err) {
    console.error("Failed to write order to Contentful", err);
    return NextResponse.json(
      { error: "Could not record your order. Please try again or contact us directly." },
      { status: 502 }
    );
  }

  return NextResponse.json({ orderNumber });
}
