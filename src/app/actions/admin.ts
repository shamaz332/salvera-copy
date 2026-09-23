"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { sendOrderDispatchedEmail } from "@/lib/mailer";
import { isOrderStatus, updateOrderStatus } from "@/lib/orders";

export type OrderStatusState = {
  error: string | null;
  message: string | null;
};

export async function updateOrderStatusAction(
  _prevState: OrderStatusState,
  formData: FormData
): Promise<OrderStatusState | never> {
  await requireUser("admin");

  const orderNumber = String(formData.get("orderNumber") ?? "").trim();
  const status = String(formData.get("status") ?? "").trim();

  if (!orderNumber) {
    return { error: "Missing order reference.", message: null };
  }

  if (!isOrderStatus(status)) {
    return { error: "Pick a valid order status.", message: null };
  }

  const previous = await updateOrderStatus(orderNumber, status);
  if (!previous) {
    return { error: "That order no longer exists.", message: null };
  }

  // Only on the transition into "dispatched", so re-saving the same status (or
  // correcting a later one back) doesn't email the customer twice.
  let outcome = "order=updated";
  if (status === "dispatched" && previous.status !== "dispatched") {
    try {
      await sendOrderDispatchedEmail({
        to: previous.customerEmail,
        name: previous.customerName,
        orderNumber: previous.orderNumber,
        shippingAddress: previous.shippingAddress,
      });
      outcome = "order=dispatched";
    } catch (err) {
      console.error(`Failed to send dispatch email for ${orderNumber}`, err);
      outcome = "order=dispatched-nomail";
    }
  }

  revalidatePath("/account");

  // Redirect rather than returning a message: the re-render that comes back with a
  // plain action result was arriving with the pre-save status, which snapped the
  // picker back to the old value. A redirect re-renders /admin from live data.
  redirect(`/admin?${outcome}`);
}
