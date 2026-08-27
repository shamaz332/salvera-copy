import "server-only";
import Stripe from "stripe";

let cachedClient: Stripe | null = null;

/** True once STRIPE_SECRET_KEY is set — lets callers degrade gracefully before
 *  Stripe is provisioned. */
export function isStripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

export function getStripeClient(): Stripe {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) throw new Error("Missing required env var: STRIPE_SECRET_KEY");
  if (!cachedClient) cachedClient = new Stripe(secretKey);
  return cachedClient;
}

export function requireWebhookSecret(): string {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) throw new Error("Missing required env var: STRIPE_WEBHOOK_SECRET");
  return secret;
}
