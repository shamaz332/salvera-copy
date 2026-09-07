"use client";

import Link from "next/link";
import { useActionState } from "react";
import { requestPasswordResetAction } from "@/app/actions/auth";
import { usePersistedEmailField } from "./usePersistedEmailField";
import { AuthField } from "./AuthField";
import { AuthAlert } from "./AuthAlert";
import { AuthSubmitButton } from "./AuthSubmitButton";
import { IconMail } from "@/components/Icons";

export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState(requestPasswordResetAction, {
    error: null,
    message: null,
  });
  const [email, setEmail] = usePersistedEmailField("salvera-forgot-password-email-draft");

  return (
    <form action={formAction} className="mt-10 space-y-5 text-left">
      <AuthField
        id="email"
        name="email"
        label="Email"
        type="email"
        autoComplete="email"
        required
        icon={<IconMail className="h-4 w-4" />}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      {state.error && <AuthAlert tone="error">{state.error}</AuthAlert>}
      {state.message && (
        <AuthAlert tone="success">
          {state.message}{" "}
          <Link href="/reset-password" className="underline underline-offset-4">
            Enter your code
          </Link>
          .
        </AuthAlert>
      )}

      <AuthSubmitButton pending={pending} pendingLabel="Sending Code…">
        Send Code
      </AuthSubmitButton>
    </form>
  );
}
