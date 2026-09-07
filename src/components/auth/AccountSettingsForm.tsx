"use client";

import { useActionState } from "react";
import { updateAccountAction } from "@/app/actions/auth";
import { AuthField } from "./AuthField";
import { AuthAlert } from "./AuthAlert";
import { AuthSubmitButton } from "./AuthSubmitButton";
import { IconLock, IconUser } from "@/components/Icons";

export function AccountSettingsForm({ name }: { name: string }) {
  const [state, formAction, pending] = useActionState(updateAccountAction, {
    error: null,
    message: null,
  });

  return (
    <form action={formAction} className="mt-8 space-y-6 text-left">
      <AuthField
        id="name"
        name="name"
        label="Full Name"
        defaultValue={name}
        required
        icon={<IconUser className="h-4 w-4" />}
      />

      <div className="border-t border-hairline pt-6">
        <p className="text-xs tracking-wide-xl uppercase text-foreground/80">Change Password</p>
        <p className="mt-1.5 text-xs text-muted">Leave blank to keep your current password.</p>

        <div className="mt-4 space-y-4">
          <AuthField
            id="currentPassword"
            name="currentPassword"
            label="Current Password"
            type="password"
            autoComplete="current-password"
            icon={<IconLock className="h-4 w-4" />}
          />
          <div className="grid gap-4 md:grid-cols-2">
            <AuthField
              id="newPassword"
              name="newPassword"
              label="New Password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              icon={<IconLock className="h-4 w-4" />}
            />
            <AuthField
              id="confirmNewPassword"
              name="confirmNewPassword"
              label="Confirm New Password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              icon={<IconLock className="h-4 w-4" />}
            />
          </div>
        </div>
      </div>

      {state.error && <AuthAlert tone="error">{state.error}</AuthAlert>}
      {state.message && <AuthAlert tone="success">{state.message}</AuthAlert>}

      <AuthSubmitButton pending={pending} pendingLabel="Saving…">
        Save Changes
      </AuthSubmitButton>
    </form>
  );
}
