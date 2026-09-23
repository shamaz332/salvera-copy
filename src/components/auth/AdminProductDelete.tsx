"use client";

import { useActionState, useState } from "react";
import { deleteProductAction } from "@/app/actions/admin";
import { AuthAlert } from "./AuthAlert";
import { IconSpinner } from "@/components/Icons";

export function AdminProductDelete({ productId, name }: { productId: string; name: string }) {
  const [state, formAction, pending] = useActionState(deleteProductAction, { error: null });
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="mt-10 border border-red-400/25 bg-red-400/5 p-6">
      <p className="text-xs tracking-wide-xl uppercase text-red-300">Delete Product</p>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Removes {name || "this product"} from the collection for good, along with its image.
        This cannot be undone.
      </p>

      {state.error && (
        <div className="mt-4">
          <AuthAlert tone="error">{state.error}</AuthAlert>
        </div>
      )}

      {confirming ? (
        <form action={formAction} className="mt-5 flex flex-wrap items-center gap-3">
          <input type="hidden" name="productId" value={productId} />
          <span className="text-sm text-foreground/90">Are you sure?</span>
          <button
            type="submit"
            disabled={pending}
            className="flex items-center gap-2 border border-red-400/60 bg-red-400/10 px-5 py-2.5 text-xs tracking-wide-xl uppercase text-red-200 transition-colors hover:bg-red-400/20 disabled:opacity-60"
          >
            {pending && <IconSpinner className="h-3.5 w-3.5 animate-spin" />}
            {pending ? "Deleting…" : "Yes, delete it"}
          </button>
          <button
            type="button"
            onClick={() => setConfirming(false)}
            disabled={pending}
            className="border border-hairline px-5 py-2.5 text-xs tracking-wide-xl uppercase text-foreground/80 transition-colors hover:border-gold hover:text-gold disabled:opacity-60"
          >
            Cancel
          </button>
        </form>
      ) : (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="mt-5 border border-red-400/40 px-5 py-2.5 text-xs tracking-wide-xl uppercase text-red-300 transition-colors hover:border-red-400/70 hover:bg-red-400/10"
        >
          Delete Product
        </button>
      )}
    </div>
  );
}
