"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { loginAction } from "@/app/actions/auth";
import { usePersistedEmailField } from "./usePersistedEmailField";
import { AuthField } from "./AuthField";
import { AuthAlert } from "./AuthAlert";
import { AuthSubmitButton } from "./AuthSubmitButton";
import { IconLock, IconMail } from "@/components/Icons";

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, { error: null });
  const [email, setEmail] = usePersistedEmailField("salvera-login-email-draft");
  const [password, setPassword] = useState("");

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
        id="password"
        name="password"
        label="Password"
        type="password"
        autoComplete="current-password"
        required
        icon={<IconLock className="h-4 w-4" />}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      {state.error && <AuthAlert tone="error">{state.error}</AuthAlert>}

      <AuthSubmitButton pending={pending} pendingLabel="Signing In…">
        Sign In
      </AuthSubmitButton>

      <div className="flex items-center justify-between text-xs text-muted">
        <Link href="/forgot-password" className="text-gold underline underline-offset-4">
          Forgot password?
        </Link>
        <span>
          New here?{" "}
          <Link href="/signup" className="text-gold underline underline-offset-4">
            Create an account
          </Link>
        </span>
      </div>
    </form>
  );
}
