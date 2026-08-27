import { NextResponse } from "next/server";
import { getStripeClient } from "@/lib/stripe";

// Confirms payment directly with Stripe rather than trusting the client-supplied
// `order` query param the checkout page redirects back with — the session_id round
// trips through Stripe's own success_url templating, so it can't be guessed or forged.
export async function GET(request: Request) {
  const sessionId = new URL(request.url).searchParams.get("session_id");
  if (!sessionId) {
    return NextResponse.json({ error: "Missing session_id." }, { status: 400 });
  }

  try {
    const session = await getStripeClient().checkout.sessions.retrieve(sessionId);
    const paid = session.payment_status === "paid";
    return NextResponse.json({
      paid,
      orderNumber: paid ? (session.client_reference_id ?? null) : null,
    });
  } catch (err) {
    console.error("Failed to verify Stripe Checkout Session", err);
    return NextResponse.json({ error: "Could not verify payment." }, { status: 502 });
  }
}
