import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createOrderRecord, UnknownProductError } from "@/lib/orders";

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

  try {
    const user = await getCurrentUser();
    const order = await createOrderRecord({
      customer: body.customer,
      lines: body.lines,
      userId: user?.id ?? null,
    });

    return NextResponse.json({ orderNumber: order.orderNumber });
  } catch (err) {
    if (err instanceof UnknownProductError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }

    console.error("Failed to write order to MySQL", err);
    return NextResponse.json(
      { error: "Could not record your order. Please try again or contact us directly." },
      { status: 502 }
    );
  }
}
