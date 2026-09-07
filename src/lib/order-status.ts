// Deliberately free of `server-only` (and of any DB import) so the admin's status
// picker, a client component, can share exactly the same list the server validates
// against — orders.ts re-exports these for server callers.

export const ORDER_STATUSES = [
  "new",
  "processing",
  "dispatched",
  "delivered",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export function isOrderStatus(value: string): value is OrderStatus {
  return (ORDER_STATUSES as readonly string[]).includes(value);
}
