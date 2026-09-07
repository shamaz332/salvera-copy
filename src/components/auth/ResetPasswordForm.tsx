"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { completePasswordResetAction } from "@/app/actions/auth";
import { usePersistedEmailField } from "./usePersistedEmailField";
import { AuthField } from "./AuthField";
import { AuthAlert } from "./AuthAlert";
import { AuthSubmitButton } from "./AuthSubmitButton";
import { IconLock, IconMail } from "@/components/Icons";

export function ResetPasswordForm() {
  const [state, formAction, pending] = useActionState(completePasswordResetAction, {
    error: null,
    message: null,
  });
  const [email, setEmail] = usePersistedEmailField("salvera-reset-password-email-draft");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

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
      <AuthField
        id="password"
        name="password"
        label="New Password"
        type="password"
        autoComplete="new-password"
        minLength={8}
        required
        icon={<IconLock className="h-4 w-4" />}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <AuthField
        id="confirmPassword"
        name="confirmPassword"
        label="Confirm New Password"
        type="password"
        autoComplete="new-password"
        minLength={8}
        required
        icon={<IconLock className="h-4 w-4" />}
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
      />

      {state.error && <AuthAlert tone="error">{state.error}</AuthAlert>}
      {state.message && <AuthAlert tone="success">{state.message}</AuthAlert>}

      <AuthSubmitButton pending={pending} pendingLabel="Updating Password…">
        Update Password
      </AuthSubmitButton>

      <p className="text-center text-xs text-muted">
        Return to{" "}
        <Link href="/login" className="text-gold underline underline-offset-4">
          sign in
        </Link>
        .
      </p>
    </form>
  );
}
