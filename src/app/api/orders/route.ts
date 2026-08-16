import { NextResponse } from "next/server";
import { getManagementClient } from "@/lib/contentful";
import type { CartLine } from "@/context/CartContext";

type OrderPayload = {
  customer: { name: string; email: string; address: string };
  lines: CartLine[];
  subtotal: number;
};

function isValidPayload(body: unknown): body is OrderPayload {
  if (!body || typeof body !== "object") return false;
  const { customer, lines, subtotal } = body as Partial<OrderPayload>;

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

  return Array.isArray(lines) && lines.length > 0 && typeof subtotal === "number";
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);

  if (!isValidPayload(body)) {
    return NextResponse.json({ error: "Invalid order payload." }, { status: 400 });
  }

  const orderNumber = `SV-${Date.now().toString(36).toUpperCase()}`;

  try {
    const client = getManagementClient();
    const entry = await client.entry.create(
      { contentTypeId: "order" },
      {
        fields: {
          orderNumber: { "en-US": orderNumber },
          customerName: { "en-US": body.customer.name },
          customerEmail: { "en-US": body.customer.email },
          shippingAddress: { "en-US": body.customer.address },
          items: { "en-US": body.lines },
          subtotal: { "en-US": body.subtotal },
          status: { "en-US": "new" },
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
