import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { logoutAction } from "@/app/actions/auth";
import { Reveal } from "@/components/motion/Reveal";
import { AuthHeading } from "@/components/auth/AuthCard";
import { AuthAlert } from "@/components/auth/AuthAlert";
import { IconChevronDown } from "@/components/Icons";
import { getCurrentUser } from "@/lib/auth";
import { formatGBP } from "@/lib/money";
import { listOrdersForViewer } from "@/lib/orders";

export const metadata: Metadata = {
  title: "My Account — SALVÉRA",
  description: "View your Salvéra orders and account details.",
};

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  // Only match guest orders by email once the address is verified — an unverified
  // account could otherwise be created against someone else's address to read
  // their order history (name, shipping address, items).
  const orders = await listOrdersForViewer({
    userId: user.id,
    email: user.emailVerifiedAt ? user.email : null,
  });

  return (
    <div className="px-6 py-16 md:px-10 md:py-20">
      <div className="mx-auto max-w-4xl">
        <Reveal>
          <AuthHeading
            title="MY ACCOUNT"
            subtitle={
              <>
                Signed in as <span className="text-foreground">{user.name}</span> · {user.email}
                {user.role === "admin" && (
                  <>
                    <br />
                    <span className="mt-2 inline-block text-xs tracking-wide-xl uppercase text-gold">
                      Admin access enabled ·{" "}
                      <Link href="/admin" className="underline underline-offset-4">
                        Open dashboard
                      </Link>
                    </span>
                  </>
                )}
              </>
            }
          />
        </Reveal>

        {!user.emailVerifiedAt && (
          <div className="mt-10">
            <AuthAlert tone="success">
              Please verify your email address to secure your account.{" "}
              <Link href="/verify-email" className="underline underline-offset-4">
                Verify now
              </Link>
              .
            </AuthAlert>
          </div>
        )}

        <section className="mt-14 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xs tracking-wide-xl uppercase text-foreground/80">Your Orders</h2>
            <form action={logoutAction}>
              <button type="submit" className="text-xs tracking-wide-xl uppercase text-gold underline underline-offset-4">
                Sign Out
              </button>
            </form>
          </div>

          <div className="border border-gold/30 bg-surface p-5 text-sm text-muted">
            <p className="text-xs tracking-wide-xl uppercase text-gold">Account Settings</p>
            <p className="mt-2">
              Update your profile details or change your password from the settings page.
            </p>
            <Link href="/account/settings" className="mt-3 inline-block text-gold underline underline-offset-4">
              Open Settings
            </Link>
          </div>

          {orders.length === 0 ? (
            <div className="border border-hairline bg-surface p-6 text-sm text-muted">
              No orders are linked to this account yet. Browse the <Link href="/collection" className="text-gold underline underline-offset-4">collection</Link> to start one.
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <details key={order.orderNumber} className="group border border-hairline bg-surface px-5 py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm">
                    <span className="flex items-center gap-3">
                      <IconChevronDown className="h-3.5 w-3.5 shrink-0 text-muted transition-transform duration-200 group-open:rotate-180" />
                      <span className="text-foreground/90">Order {order.orderNumber}</span>
                    </span>
                    <span className="flex items-center gap-4">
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
                  <div className="mt-4 space-y-3 border-t border-hairline pt-4 text-sm text-muted">
                    <p>Status: <span className="text-foreground capitalize">{order.status}</span></p>
                    <p>Placed: <span className="text-foreground">{new Date(order.placedAt).toLocaleString("en-GB")}</span></p>
                    <p className="whitespace-pre-line">{order.shippingAddress}</p>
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
                  </div>
                </details>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
