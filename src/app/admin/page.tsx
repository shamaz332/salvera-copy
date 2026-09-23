import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminOrderStatus } from "@/components/auth/AdminOrderStatus";
import { AuthHeading } from "@/components/auth/AuthCard";
import { AuthAlert } from "@/components/auth/AuthAlert";
import { Reveal } from "@/components/motion/Reveal";
import { IconChevronDown, IconDiamond, IconHanger, IconUser } from "@/components/Icons";
import { requireUser } from "@/lib/auth";
import { formatGBP } from "@/lib/money";
import { listOrdersForViewer } from "@/lib/orders";
import { getProducts } from "@/lib/products";

export const metadata: Metadata = {
  title: "Admin Dashboard — SALVÉRA",
  description: "Review orders and create new product entries.",
};

const ORDER_NOTICES: Record<string, string> = {
  updated: "Order status updated.",
  dispatched: "Order marked as dispatched — the customer has been emailed.",
  "dispatched-nomail": "Order marked as dispatched, but the customer email could not be sent.",
};

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ product?: string; order?: string }>;
}) {
  const user = await requireUser("admin");
  if (user.role !== "admin") {
    redirect("/account");
  }

  const [orders, products, { order: orderNotice }] = await Promise.all([
    listOrdersForViewer({}),
    getProducts(),
    searchParams,
  ]);
  const unpaidOrders = orders.filter((order) => order.paymentStatus === "unpaid");
  const notice = orderNotice ? ORDER_NOTICES[orderNotice] : undefined;

  return (
    <div className="px-6 py-16 md:px-10 md:py-20">
      <div className="mx-auto max-w-6xl space-y-14">
        <Reveal>
          <AuthHeading title="ADMIN DASHBOARD" subtitle="Manage orders, check unpaid sessions, and add new products." />
        </Reveal>

        {notice && <AuthAlert tone="success">{notice}</AuthAlert>}

        <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="border border-hairline bg-surface p-5">
            <IconDiamond className="h-5 w-5 text-gold" />
            <p className="mt-3 text-xs tracking-wide-xl uppercase text-muted">Total Orders</p>
            <p className="mt-1 font-serif text-3xl text-gold">{orders.length}</p>
          </div>
          <div className={`border p-5 ${unpaidOrders.length > 0 ? "border-gold/50 bg-gold/5" : "border-hairline bg-surface"}`}>
            <IconHanger className="h-5 w-5 text-gold" />
            <p className="mt-3 text-xs tracking-wide-xl uppercase text-muted">Pending Payment</p>
            <p className="mt-1 font-serif text-3xl text-gold">{unpaidOrders.length}</p>
          </div>
          <div className="border border-hairline bg-surface p-5">
            <IconDiamond className="h-5 w-5 text-gold" />
            <p className="mt-3 text-xs tracking-wide-xl uppercase text-muted">Products</p>
            <p className="mt-1 font-serif text-3xl text-gold">{products.length}</p>
          </div>
          <div className="border border-hairline bg-surface p-5">
            <IconUser className="h-5 w-5 text-gold" />
            <p className="mt-3 text-xs tracking-wide-xl uppercase text-muted">Signed In As</p>
            <p className="mt-1 text-sm text-foreground">{user.name}</p>
            <p className="text-xs text-muted">{user.email}</p>
          </div>
        </section>

        <section>
          <h2 className="text-xs tracking-wide-xl uppercase text-foreground/80">Orders</h2>
          <div className="mt-5 space-y-4">
            {orders.length === 0 ? (
              <div className="border border-hairline bg-surface p-6 text-sm text-muted">No orders have been created yet.</div>
            ) : (
              orders.map((order) => (
                <details key={order.orderNumber} className="group border border-hairline bg-surface px-5 py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm">
                    <span className="flex items-center gap-3">
                      <IconChevronDown className="h-3.5 w-3.5 shrink-0 text-muted transition-transform duration-200 group-open:rotate-180" />
                      <span className="text-foreground/90">
                        {order.orderNumber} · {order.customerEmail}
                      </span>
                    </span>
                    <span className="flex items-center gap-4">
                      <span className="text-xs tracking-wide-xl uppercase text-foreground/70">
                        {order.status}
                      </span>
                      <span
                        className={`text-xs tracking-wide-xl uppercase ${
                          order.paymentStatus === "paid" ? "text-gold" : "text-muted"
                        }`}
                      >
                        {order.paymentStatus}
                      </span>
                      <span className="text-gold">{formatGBP(order.subtotalCents)}</span>
                    </span>
                  </summary>
                  <div className="mt-4 space-y-4 border-t border-hairline pt-4 text-sm text-muted">
                    <div className="space-y-2">
                      <p>Customer: <span className="text-foreground">{order.customerName}</span></p>
                      <p>Email: <span className="text-foreground">{order.customerEmail}</span></p>
                      <p>Placed: <span className="text-foreground">{new Date(order.placedAt).toLocaleString("en-GB")}</span></p>
                      <p className="whitespace-pre-line">{order.shippingAddress}</p>
                    </div>
                    <ul className="space-y-2 border-t border-hairline pt-4">
                      {order.items.map((item) => (
                        <li key={`${order.orderNumber}-${item.slug}-${item.size}`} className="flex justify-between gap-4">
                          <span>
                            {item.name} ({item.size}) × {item.quantity}
                          </span>
                          <span className="text-gold">{formatGBP(item.priceCents * item.quantity)}</span>
                        </li>
                      ))}
                    </ul>
                    <AdminOrderStatus orderNumber={order.orderNumber} status={order.status} />
                  </div>
                </details>
              ))
            )}
          </div>
        </section>

      </div>
    </div>
  );
}
