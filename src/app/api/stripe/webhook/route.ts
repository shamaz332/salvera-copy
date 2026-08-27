import { NextResponse } from "next/server";
import Stripe from "stripe";
import { getStripeClient, requireWebhookSecret } from "@/lib/stripe";
import { getManagementClient } from "@/lib/contentful";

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
        const client = getManagementClient();
        const { items } = await client.entry.getMany({
          query: { content_type: "order", "fields.orderNumber": orderNumber, limit: 1 },
        });
        const entry = items[0];

        if (entry) {
          entry.fields.paymentStatus = { "en-US": "paid" };
          entry.fields.stripeSessionId = { "en-US": session.id };
          const updated = await client.entry.update({ entryId: entry.sys.id }, entry);
          await client.entry.publish({ entryId: updated.sys.id }, updated);
        } else {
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
