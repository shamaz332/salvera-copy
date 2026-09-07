import "server-only";

import { randomUUID } from "node:crypto";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { getDb } from "./db";
import { sendOrderConfirmationEmail } from "./mailer";
import { type OrderStatus } from "./order-status";
import { getProducts } from "./products";
import { normalizeEmail } from "./users";

export { ORDER_STATUSES, isOrderStatus, type OrderStatus } from "./order-status";

export type OrderLineRequest = {
  slug: string;
  size: string;
  quantity: number;
};

export type CustomerDetails = {
  name: string;
  email: string;
  address: string;
};

export type OrderItem = {
  slug: string;
  name: string;
  size: string;
  quantity: number;
  priceCents: number;
};

export type OrderRecord = {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  shippingAddress: string;
  subtotalCents: number;
  status: string;
  paymentStatus: "unpaid" | "paid";
  stripeSessionId: string | null;
  placedAt: string;
  userId: string | null;
  items: OrderItem[];
};

type OrderRow = RowDataPacket & {
  id: string;
  order_number: string;
  customer_name: string;
  customer_email: string;
  shipping_address: string;
  subtotal_cents: number;
  status: string;
  payment_status: "unpaid" | "paid";
  stripe_session_id: string | null;
  placed_at: Date;
  user_id: string | null;
};

type OrderItemRow = RowDataPacket & {
  order_id: string;
  slug: string;
  name: string;
  size: string;
  quantity: number;
  price_cents: number;
};

export class UnknownProductError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UnknownProductError";
  }
}

function orderNumber(): string {
  return `SV-${Date.now().toString(36).toUpperCase()}`;
}

function toOrderRecord(row: OrderRow, items: OrderItemRow[]): OrderRecord {
  return {
    id: row.id,
    orderNumber: row.order_number,
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    shippingAddress: row.shipping_address,
    subtotalCents: row.subtotal_cents,
    status: row.status,
    paymentStatus: row.payment_status,
    stripeSessionId: row.stripe_session_id,
    placedAt: row.placed_at.toISOString(),
    userId: row.user_id,
    items: items.map((item) => ({
      slug: item.slug,
      name: item.name,
      size: item.size,
      quantity: item.quantity,
      priceCents: item.price_cents,
    })),
  };
}

async function loadItems(orderIds: string[]): Promise<OrderItemRow[]> {
  if (orderIds.length === 0) return [];

  const placeholders = orderIds.map(() => "?").join(", ");
  const [rows] = await getDb().execute<OrderItemRow[]>(
    `SELECT order_id, slug, name, size, quantity, price_cents
     FROM order_items
     WHERE order_id IN (${placeholders})
     ORDER BY created_at ASC`,
    orderIds
  );

  return rows;
}

export async function createOrderRecord(input: {
  customer: CustomerDetails;
  lines: OrderLineRequest[];
  userId?: string | null;
}): Promise<OrderRecord> {
  const products = await getProducts();
  const items: OrderItem[] = [];

  for (const line of input.lines) {
    const product = products.find((p) => p.slug === line.slug);
    if (!product) {
      throw new UnknownProductError(
        "One of the items in your bag is no longer available. Please review your bag and try again."
      );
    }

    items.push({
      slug: product.slug,
      name: product.name,
      size: line.size,
      quantity: line.quantity,
      priceCents: Math.round(product.price * 100),
    });
  }

  const subtotalCents = items.reduce((sum, item) => sum + item.priceCents * item.quantity, 0);
  const createdOrderId = randomUUID();
  const createdOrderNumber = orderNumber();
  const normalizedEmail = normalizeEmail(input.customer.email);
  const connection = await getDb().getConnection();

  try {
    await connection.beginTransaction();

    await connection.execute(
      `INSERT INTO orders (
        id,
        order_number,
        user_id,
        customer_name,
        customer_email,
        shipping_address,
        subtotal_cents,
        status,
        payment_status,
        placed_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(6))`,
      [
        createdOrderId,
        createdOrderNumber,
        input.userId ?? null,
        input.customer.name.trim(),
        normalizedEmail,
        input.customer.address.trim(),
        subtotalCents,
        "new",
        "unpaid",
      ]
    );

    for (const item of items) {
      await connection.execute(
        `INSERT INTO order_items (
          id,
          order_id,
          slug,
          name,
          size,
          quantity,
          price_cents
        ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          randomUUID(),
          createdOrderId,
          item.slug,
          item.name,
          item.size,
          item.quantity,
          item.priceCents,
        ]
      );
    }

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }

  return {
    id: createdOrderId,
    orderNumber: createdOrderNumber,
    customerName: input.customer.name.trim(),
    customerEmail: normalizedEmail,
    shippingAddress: input.customer.address.trim(),
    subtotalCents,
    status: "new",
    paymentStatus: "unpaid",
    stripeSessionId: null,
    placedAt: new Date().toISOString(),
    userId: input.userId ?? null,
    items,
  };
}

export async function getOrderByNumber(orderNumber: string): Promise<OrderRecord | null> {
  const [rows] = await getDb().execute<OrderRow[]>(
    `SELECT id, order_number, user_id, customer_name, customer_email, shipping_address,
            subtotal_cents, status, payment_status, stripe_session_id, placed_at
     FROM orders
     WHERE order_number = ?
     LIMIT 1`,
    [orderNumber]
  );

  const row = rows[0];
  if (!row) return null;

  const items = await loadItems([row.id]);
  return toOrderRecord(row, items);
}

/**
 * Flips an order to paid and sends the confirmation email.
 *
 * The `payment_status <> 'paid'` guard makes this idempotent: Stripe's webhook and
 * the checkout page's verify-session call both land here for the same order (and
 * Stripe retries webhooks), so only the call that actually performs the transition
 * gets a truthy result — and therefore only one confirmation email is ever sent.
 *
 * Returns true only when this call was the one that marked it paid.
 */
export async function markOrderPaid(orderNumber: string, stripeSessionId: string): Promise<boolean> {
  const [result] = await getDb().execute<ResultSetHeader>(
    `UPDATE orders
     SET payment_status = 'paid', stripe_session_id = ?
     WHERE order_number = ?
       AND payment_status <> 'paid'`,
    [stripeSessionId, orderNumber]
  );

  if (!result.affectedRows) return false;

  const order = await getOrderByNumber(orderNumber);
  if (order) {
    try {
      await sendOrderConfirmationEmail({
        to: order.customerEmail,
        name: order.customerName,
        orderNumber: order.orderNumber,
        shippingAddress: order.shippingAddress,
        subtotalCents: order.subtotalCents,
        items: order.items,
      });
    } catch (err) {
      // The payment already succeeded — letting a mail failure throw would fail the
      // webhook response and have Stripe retry an order that's already recorded.
      console.error(`Failed to send order confirmation for ${orderNumber}`, err);
    }
  }

  return true;
}

/** Returns the order as it was *before* the change, so callers can react to the transition. */
export async function updateOrderStatus(
  orderNumber: string,
  status: OrderStatus
): Promise<OrderRecord | null> {
  const previous = await getOrderByNumber(orderNumber);
  if (!previous) return null;

  await getDb().execute(`UPDATE orders SET status = ? WHERE order_number = ?`, [
    status,
    orderNumber,
  ]);

  return previous;
}

export async function listOrdersForViewer(filters: {
  userId?: string | null;
  email?: string | null;
}): Promise<OrderRecord[]> {
  const clauses: string[] = [];
  const params: Array<string> = [];

  if (filters.userId) {
    clauses.push("user_id = ?");
    params.push(filters.userId);
  }

  if (filters.email) {
    clauses.push("customer_email = ?");
    params.push(normalizeEmail(filters.email));
  }

  const where = clauses.length > 0 ? `WHERE ${clauses.map((clause) => `(${clause})`).join(" OR ")}` : "";

  const [rows] = await getDb().execute<OrderRow[]>(
    `SELECT id, order_number, user_id, customer_name, customer_email, shipping_address,
            subtotal_cents, status, payment_status, stripe_session_id, placed_at
     FROM orders
     ${where}
     ORDER BY placed_at DESC`,
    params
  );

  const items = await loadItems(rows.map((row) => row.id));
  const itemsByOrderId = new Map<string, OrderItemRow[]>();

  for (const item of items) {
    const current = itemsByOrderId.get(item.order_id) ?? [];
    current.push(item);
    itemsByOrderId.set(item.order_id, current);
  }

  return rows.map((row) => toOrderRecord(row, itemsByOrderId.get(row.id) ?? []));
}
