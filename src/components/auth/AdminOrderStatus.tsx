"use client";

import { useActionState, useState } from "react";
import { updateOrderStatusAction } from "@/app/actions/admin";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/order-status";
import { IconSpinner } from "@/components/Icons";

export function AdminOrderStatus({
  orderNumber,
  status,
}: {
  orderNumber: string;
  status: string;
}) {
  const [state, formAction, pending] = useActionState(updateOrderStatusAction, {
    error: null,
    message: null,
  });
  const [selected, setSelected] = useState<OrderStatus>(
    (ORDER_STATUSES as readonly string[]).includes(status) ? (status as OrderStatus) : "new"
  );

  return (
    <form action={formAction} className="border-t border-hairline pt-4">
      <input type="hidden" name="orderNumber" value={orderNumber} />
      <label
        htmlFor={`status-${orderNumber}`}
        className="text-xs tracking-wide-xl uppercase text-foreground/80"
      >
        Fulfilment Status
      </label>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <select
          id={`status-${orderNumber}`}
          name="status"
          value={selected}
          onChange={(e) => setSelected(e.target.value as OrderStatus)}
          className="border border-hairline bg-surface px-4 py-2.5 text-sm text-foreground transition-colors focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold/40"
        >
          {ORDER_STATUSES.map((option) => (
            <option key={option} value={option} className="bg-surface text-foreground">
              {option}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={pending}
          className="flex items-center gap-2 border border-gold px-5 py-2.5 text-xs tracking-wide-xl uppercase text-gold transition-colors hover:bg-gold hover:text-background disabled:opacity-60"
        >
          {pending && <IconSpinner className="h-3.5 w-3.5 animate-spin" />}
          {pending ? "Saving…" : "Update"}
        </button>
      </div>

      {selected === "dispatched" && status !== "dispatched" && (
        <p className="mt-2 text-xs text-muted">
          Saving this will email the customer to say their order is on its way.
        </p>
      )}
      {state.error && <p className="mt-2 text-xs text-red-400">{state.error}</p>}
    </form>
  );
}
