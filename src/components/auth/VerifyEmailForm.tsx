"use client";

import { useActionState, useState } from "react";
import { verifyEmailAction, resendVerificationAction } from "@/app/actions/auth";
import { AuthField } from "./AuthField";
import { AuthAlert } from "./AuthAlert";
import { AuthSubmitButton } from "./AuthSubmitButton";

export function VerifyEmailForm() {
  const [state, formAction, pending] = useActionState(verifyEmailAction, { error: null, message: null });
  const [resendState, resendAction, resendPending] = useActionState(resendVerificationAction, {
    error: null,
    message: null,
  });
  const [code, setCode] = useState("");

  return (
    <div className="mt-10 space-y-6 text-left">
      <form action={formAction} className="space-y-5">
        <AuthField
          id="code"
          name="code"
          label="Verification Code"
          inputMode="numeric"
          autoComplete="one-time-code"
          required
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />

        {state.error && <AuthAlert tone="error">{state.error}</AuthAlert>}
        {state.message && <AuthAlert tone="success">{state.message}</AuthAlert>}

        <AuthSubmitButton pending={pending} pendingLabel="Verifying…">
          Verify Email
        </AuthSubmitButton>
      </form>

      <form action={resendAction} className="text-center">
        {resendState.error && (
          <p className="mb-2 text-xs text-red-400">{resendState.error}</p>
        )}
        {resendState.message && (
          <p className="mb-2 text-xs text-muted">{resendState.message}</p>
        )}
        <button
          type="submit"
          disabled={resendPending}
          className="text-xs tracking-wide-xl uppercase text-gold underline underline-offset-4 disabled:opacity-50"
        >
          {resendPending ? "Sending…" : "Resend Code"}
        </button>
      </form>
    </div>
  );
}
