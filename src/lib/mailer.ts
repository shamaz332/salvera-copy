import "server-only";

import { formatGBP } from "./money";
import { SITE_URL } from "./seo";

// Hostinger's mail service is a REST API (bearer-token auth), not SMTP — see
// https://api.mail.hostinger.com. A send call is scoped to a mailbox's
// resourceId, which we look up once via /me from the mailbox address in
// MAIL_FROM_ADDRESS and cache for the life of the server process.
const API_BASE = "https://api.mail.hostinger.com/api/v1";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required env var: ${name}`);
  return value;
}

type HostingerMailbox = { resourceId: string; address: string };

let cachedMailboxResourceId: string | null = null;

async function getMailboxResourceId(): Promise<string> {
  if (cachedMailboxResourceId) return cachedMailboxResourceId;

  const apiKey = requireEnv("HOSTINGER_MAIL_API_KEY");
  const fromAddress = requireEnv("MAIL_FROM_ADDRESS").trim().toLowerCase();

  const res = await fetch(`${API_BASE}/me`, {
    headers: { Authorization: `Bearer ${apiKey}` },
  });
  if (!res.ok) {
    throw new Error(`Hostinger Mail API: failed to look up mailbox (HTTP ${res.status})`);
  }

  const body = (await res.json()) as { data?: { mailboxes?: HostingerMailbox[] } };
  const mailbox = body.data?.mailboxes?.find((m) => m.address.toLowerCase() === fromAddress);
  if (!mailbox) {
    throw new Error(`Hostinger Mail API: no mailbox found matching MAIL_FROM_ADDRESS (${fromAddress})`);
  }

  cachedMailboxResourceId = mailbox.resourceId;
  return cachedMailboxResourceId;
}

async function sendMail(input: { to: string; subject: string; text: string; html: string }): Promise<void> {
  const apiKey = requireEnv("HOSTINGER_MAIL_API_KEY");
  const mailboxResourceId = await getMailboxResourceId();

  const res = await fetch(`${API_BASE}/mailboxes/${mailboxResourceId}/send`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      to: [input.to],
      subject: input.subject,
      text: input.text,
      html: input.html,
    }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Hostinger Mail API: failed to send email (HTTP ${res.status}) ${detail}`);
  }
}

export async function sendPasswordResetCodeEmail(input: {
  to: string;
  name: string;
  code: string;
}): Promise<void> {
  const resetUrl = `${SITE_URL}/reset-password`;

  await sendMail({
    to: input.to,
    subject: "Your Salvéra password reset code",
    text: [
      `Hello ${input.name},`,
      "",
      `Your Salvéra password reset code is: ${input.code}`,
      "",
      `Enter this code at: ${resetUrl}`,
      "",
      "This code expires in 1 hour.",
      "If you did not request this email, you can ignore it.",
    ].join("\n"),
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111;">
        <p>Hello ${input.name},</p>
        <p>Your Salvéra password reset code is:</p>
        <p style="font-size: 32px; letter-spacing: 0.2em; font-weight: 700; margin: 24px 0;">${input.code}</p>
        <p>Enter this code at <a href="${resetUrl}">${resetUrl}</a>.</p>
        <p>This code expires in 1 hour.</p>
        <p>If you did not request this email, you can ignore it.</p>
      </div>
    `,
  });
}

export async function sendVerificationCodeEmail(input: {
  to: string;
  name: string;
  code: string;
}): Promise<void> {
  const verifyUrl = `${SITE_URL}/verify-email`;

  await sendMail({
    to: input.to,
    subject: "Verify your Salvéra account",
    text: [
      `Hello ${input.name},`,
      "",
      `Your Salvéra email verification code is: ${input.code}`,
      "",
      `Enter this code at: ${verifyUrl}`,
      "",
      "This code expires in 1 hour.",
      "If you did not create a Salvéra account, you can ignore this email.",
    ].join("\n"),
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111;">
        <p>Hello ${input.name},</p>
        <p>Your Salvéra email verification code is:</p>
        <p style="font-size: 32px; letter-spacing: 0.2em; font-weight: 700; margin: 24px 0;">${input.code}</p>
        <p>Enter this code at <a href="${verifyUrl}">${verifyUrl}</a>.</p>
        <p>This code expires in 1 hour.</p>
        <p>If you did not create a Salvéra account, you can ignore this email.</p>
      </div>
    `,
  });
}

// Shaped inline rather than importing OrderRecord: orders.ts already imports this
// module to send the mail, and taking its type back would be a circular import.
export type OrderConfirmationInput = {
  to: string;
  name: string;
  orderNumber: string;
  shippingAddress: string;
  subtotalCents: number;
  items: { name: string; size: string; quantity: number; priceCents: number }[];
};

export async function sendOrderConfirmationEmail(input: OrderConfirmationInput): Promise<void> {
  const itemLine = (item: OrderConfirmationInput["items"][number]) =>
    `${item.name} (${item.size}) x ${item.quantity} — ${formatGBP(item.priceCents * item.quantity)}`;

  await sendMail({
    to: input.to,
    subject: `Your Salvéra order ${input.orderNumber}`,
    text: [
      `Hello ${input.name},`,
      "",
      "Thank you for your order — we have received your payment and your pieces are being prepared.",
      "",
      `Order number: ${input.orderNumber}`,
      "",
      "Items:",
      ...input.items.map((item) => `  ${itemLine(item)}`),
      "",
      `Total: ${formatGBP(input.subtotalCents)}`,
      "",
      "Delivering to:",
      input.shippingAddress,
      "",
      "We will email you again as soon as your order is dispatched.",
      "",
      "Salvéra Design London",
    ].join("\n"),
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111;">
        <p>Hello ${input.name},</p>
        <p>Thank you for your order — we have received your payment and your pieces are being prepared.</p>
        <p style="margin: 24px 0; font-size: 18px;">
          Order number: <strong>${input.orderNumber}</strong>
        </p>
        <table style="border-collapse: collapse; width: 100%; max-width: 520px;">
          <tbody>
            ${input.items
              .map(
                (item) => `
              <tr>
                <td style="padding: 8px 0; border-bottom: 1px solid #eee;">
                  ${item.name} (${item.size}) &times; ${item.quantity}
                </td>
                <td style="padding: 8px 0; border-bottom: 1px solid #eee; text-align: right; white-space: nowrap;">
                  ${formatGBP(item.priceCents * item.quantity)}
                </td>
              </tr>`
              )
              .join("")}
            <tr>
              <td style="padding: 12px 0; font-weight: 700;">Total</td>
              <td style="padding: 12px 0; text-align: right; font-weight: 700;">
                ${formatGBP(input.subtotalCents)}
              </td>
            </tr>
          </tbody>
        </table>
        <p style="margin-top: 24px;"><strong>Delivering to</strong><br />${input.shippingAddress.replace(/\n/g, "<br />")}</p>
        <p>We will email you again as soon as your order is dispatched.</p>
        <p style="margin-top: 24px; color: #666;">Salvéra Design London</p>
      </div>
    `,
  });
}

export async function sendOrderDispatchedEmail(input: {
  to: string;
  name: string;
  orderNumber: string;
  shippingAddress: string;
}): Promise<void> {
  await sendMail({
    to: input.to,
    subject: `Your Salvéra order ${input.orderNumber} is on its way`,
    text: [
      `Hello ${input.name},`,
      "",
      `Good news — order ${input.orderNumber} has been dispatched and is on its way to you.`,
      "",
      "Delivering to:",
      input.shippingAddress,
      "",
      `You can view your orders any time at ${SITE_URL}/account.`,
      "",
      "Salvéra Design London",
    ].join("\n"),
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111;">
        <p>Hello ${input.name},</p>
        <p>Good news — order <strong>${input.orderNumber}</strong> has been dispatched and is on its way to you.</p>
        <p><strong>Delivering to</strong><br />${input.shippingAddress.replace(/\n/g, "<br />")}</p>
        <p>You can view your orders any time in <a href="${SITE_URL}/account">your account</a>.</p>
        <p style="margin-top: 24px; color: #666;">Salvéra Design London</p>
      </div>
    `,
  });
}
