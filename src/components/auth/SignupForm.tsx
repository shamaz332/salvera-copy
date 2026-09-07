"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { signupAction } from "@/app/actions/auth";
import { usePersistedEmailField } from "./usePersistedEmailField";
import { AuthField } from "./AuthField";
import { AuthAlert } from "./AuthAlert";
import { AuthSubmitButton } from "./AuthSubmitButton";
import { IconLock, IconMail, IconUser } from "@/components/Icons";

export function SignupForm() {
  const [state, formAction, pending] = useActionState(signupAction, { error: null });
  const [name, setName] = useState("");
  const [email, setEmail] = usePersistedEmailField("salvera-signup-email-draft");
  const [password, setPassword] = useState("");

  return (
    <form action={formAction} className="mt-10 space-y-5 text-left">
      <AuthField
        id="name"
        name="name"
        label="Full Name"
        autoComplete="name"
        required
        icon={<IconUser className="h-4 w-4" />}
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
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
      <div>
        <AuthField
          id="password"
          name="password"
          label="Password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          icon={<IconLock className="h-4 w-4" />}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <p className="mt-1.5 text-xs text-muted">At least 8 characters.</p>
      </div>

      {state.error && <AuthAlert tone="error">{state.error}</AuthAlert>}

      <AuthSubmitButton pending={pending} pendingLabel="Creating Account…">
        Create Account
      </AuthSubmitButton>

      <p className="text-center text-xs text-muted">
        Already have an account?{" "}
        <Link href="/login" className="text-gold underline underline-offset-4">
          Sign in
        </Link>
        .
      </p>
    </form>
  );
}
