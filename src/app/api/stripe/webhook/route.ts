import { NextResponse } from "next/server";
import Stripe from "stripe";
import { getStripeClient, requireWebhookSecret } from "@/lib/stripe";
import { markOrderPaid } from "@/lib/orders";

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing signature." }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = getStripeClient().webhooks.constructEvent(rawBody, signature, requireWebhookSecret());
  } catch (err) {
    console.error("Stripe webhook signature verification failed", err);
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const orderNumber = session.client_reference_id;

    if (orderNumber) {
      try {
        const updated = await markOrderPaid(orderNumber, session.id);
        if (!updated) {
          console.error(`Stripe webhook: no order found for orderNumber ${orderNumber}`);
        }
      } catch (err) {
        console.error("Failed to update order after Stripe payment", err);
        return NextResponse.json({ error: "Failed to update order." }, { status: 500 });
      }
    }
  }

  return NextResponse.json({ received: true });
}
