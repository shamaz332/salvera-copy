"use server";

import { redirect } from "next/navigation";
import { createSession, clearUserSessions, destroyCurrentSession, getCurrentUser } from "@/lib/auth";
import {
  createAndSendPasswordResetCode,
  getLatestActivePasswordResetCode,
  incrementPasswordResetCodeAttempts,
  isPasswordResetCodeValid,
  markPasswordResetCodeUsed,
} from "@/lib/password-reset-codes";
import {
  createAndSendVerificationCode,
  getLatestActiveVerificationCode,
  incrementVerificationCodeAttempts,
  isVerificationCodeValid,
  markVerificationCodeUsed,
} from "@/lib/email-verification";
import { hashPassword, verifyPassword } from "@/lib/password";
import {
  clearRateLimit,
  clientIp,
  consumeRateLimit,
  retryAfterMessage,
} from "@/lib/rate-limit";
import {
  createUser,
  getUserByEmail,
  getUserByIdWithPassword,
  linkOrdersToUser,
  markUserEmailVerified,
  normalizeEmail,
  updateUserName,
  updateUserPassword,
} from "@/lib/users";

const MINUTE = 60 * 1000;

// A real scrypt hash of a throwaway string. Compared against when no account
// matches, so a missing account costs the same time as a wrong password —
// otherwise response timing alone reveals which addresses are registered.
const DUMMY_PASSWORD_HASH =
  "scrypt$e17ed9d52f0564e89257f30cb2fc2d24$306cbe4d658290fcd73ee3faefe9e997721fdd10eb456e46a7fcf3fb9382a7cebb2e67116926b993ea363d90c549b6fc5043ec272eec1fc6404cc64a30a90a60";

export type AuthFormState = {
  error: string | null;
};

export type EmailVerificationState = {
  error: string | null;
  message: string | null;
};

export type PasswordResetRequestState = {
  error: string | null;
  message: string | null;
};

export type PasswordResetState = {
  error: string | null;
  message: string | null;
};

export type AccountSettingsState = {
  error: string | null;
  message: string | null;
};

function fail(message: string): AuthFormState {
  return { error: message };
}

export async function loginAction(
  _prevState: AuthFormState,
  formData: FormData
): Promise<AuthFormState | never> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return fail("Enter your email and password.");
  }

  // Two buckets: a tight per-account one stops a targeted brute force, and a
  // looser per-IP one stops the same attacker spraying one guess across many
  // accounts. Both are counted before the password is checked so the limit
  // applies whether or not the account exists.
  const emailBucket = `login:${normalizeEmail(email)}`;
  const ipBucket = `login-ip:${await clientIp()}`;

  // Sequential, not Promise.all: concurrent upserts against the same unique index
  // can deadlock in InnoDB, and these are single indexed writes either way.
  const emailLimit = await consumeRateLimit(emailBucket, { limit: 5, windowMs: 15 * MINUTE });
  const ipLimit = await consumeRateLimit(ipBucket, { limit: 30, windowMs: 15 * MINUTE });

  if (!emailLimit.allowed) return fail(retryAfterMessage(emailLimit.retryAfterSeconds));
  if (!ipLimit.allowed) return fail(retryAfterMessage(ipLimit.retryAfterSeconds));

  // One message for both "no such account" and "wrong password": distinguishing
  // them lets anyone probe the site to learn which email addresses have accounts.
  const user = await getUserByEmail(email);
  const passwordValid = await verifyPassword(password, user?.passwordHash ?? DUMMY_PASSWORD_HASH);

  if (!user || !passwordValid) {
    return fail("That email and password combination is not recognised.");
  }

  await clearRateLimit(emailBucket);
  await clearRateLimit(ipBucket);
  await createSession(user.id);
  redirect(user.role === "admin" ? "/admin" : "/account");
}

export async function signupAction(
  _prevState: AuthFormState,
  formData: FormData
): Promise<AuthFormState | never> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (name.length < 2) {
    return fail("Enter your full name.");
  }

  if (!email.includes("@")) {
    return fail("Enter a valid email address.");
  }

  if (password.length < 8) {
    return fail("Password must be at least 8 characters long.");
  }

  // Signup sends a verification email, so an unthrottled endpoint is both a way
  // to fill the users table and a way to send mail on demand.
  const signupLimit = await consumeRateLimit(`signup-ip:${await clientIp()}`, {
    limit: 5,
    windowMs: 60 * MINUTE,
  });
  if (!signupLimit.allowed) {
    return fail(retryAfterMessage(signupLimit.retryAfterSeconds));
  }

  const existingUser = await getUserByEmail(email);
  if (existingUser) {
    return fail("An account already exists with that email.");
  }

  const passwordHash = await hashPassword(password);
  const user = await createUser({ name, email, passwordHash });
  // Guest orders are deliberately NOT linked here — anyone can type any address
  // into signup, so claiming orders placed against it has to wait until the
  // verification code proves they actually receive mail there.
  await createSession(user.id);

  try {
    await createAndSendVerificationCode(user.id);
  } catch (err) {
    // Don't block account creation on a flaky mail server — the account page
    // shows a "resend" option, so this isn't the user's only chance.
    console.error("Failed to send verification code after signup", err);
  }

  redirect("/account");
}

export async function logoutAction(): Promise<never> {
  await destroyCurrentSession();
  redirect("/login");
}

export async function verifyEmailAction(
  _prevState: EmailVerificationState,
  formData: FormData
): Promise<EmailVerificationState | never> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  if (user.emailVerifiedAt) {
    return { error: null, message: "Your email is already verified." };
  }

  const code = String(formData.get("code") ?? "").trim();
  if (!code) {
    return { error: "Enter the code from your inbox.", message: null };
  }

  const verificationCode = await getLatestActiveVerificationCode(user.id);
  if (!verificationCode) {
    return { error: "This code is invalid or has expired. Request a new one below.", message: null };
  }

  if (verificationCode.attempts >= 5) {
    return { error: "This code has been locked after too many attempts. Request a new one below.", message: null };
  }

  if (!isVerificationCodeValid(code, verificationCode.code_hash)) {
    await incrementVerificationCodeAttempts(verificationCode.id);
    return { error: "The code is incorrect.", message: null };
  }

  await markVerificationCodeUsed(verificationCode.id);
  await markUserEmailVerified(user.id);
  // Now that the address is proven, any guest orders placed with it are safe to
  // attach to this account.
  await linkOrdersToUser(user.id, user.email);

  redirect("/account?verified=1");
}

export async function resendVerificationAction(): Promise<EmailVerificationState> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  if (user.emailVerifiedAt) {
    return { error: null, message: "Your email is already verified." };
  }

  const resendLimit = await consumeRateLimit(`verify-resend:${user.id}`, {
    limit: 3,
    windowMs: 15 * MINUTE,
  });
  if (!resendLimit.allowed) {
    return { error: retryAfterMessage(resendLimit.retryAfterSeconds), message: null };
  }

  try {
    await createAndSendVerificationCode(user.id);
    return { error: null, message: "A new verification code has been sent to your email address." };
  } catch {
    return { error: "We could not send the verification code right now.", message: null };
  }
}

export async function requestPasswordResetAction(
  _prevState: PasswordResetRequestState,
  formData: FormData
): Promise<PasswordResetRequestState> {
  const email = String(formData.get("email") ?? "").trim();

  if (!email) {
    return { error: "Enter the email address for your account.", message: null };
  }

  // Per-address so nobody can bombard one inbox with reset codes, per-IP so the
  // endpoint can't be used to send mail in bulk.
  const emailLimit = await consumeRateLimit(`reset:${normalizeEmail(email)}`, {
    limit: 3,
    windowMs: 15 * MINUTE,
  });
  const ipLimit = await consumeRateLimit(`reset-ip:${await clientIp()}`, {
    limit: 10,
    windowMs: 60 * MINUTE,
  });

  if (!emailLimit.allowed) {
    return { error: retryAfterMessage(emailLimit.retryAfterSeconds), message: null };
  }
  if (!ipLimit.allowed) {
    return { error: retryAfterMessage(ipLimit.retryAfterSeconds), message: null };
  }

  try {
    // Deliberately the same wording whether or not an account matched — a
    // different message for each case is a way to enumerate registered addresses.
    await createAndSendPasswordResetCode(email);

    return {
      error: null,
      message: "If an account exists for that email, a reset code has been sent.",
    };
  } catch {
    return { error: "We could not send the reset code right now.", message: null };
  }
}

export async function completePasswordResetAction(
  _prevState: PasswordResetState,
  formData: FormData
): Promise<PasswordResetState | never> {
  const email = String(formData.get("email") ?? "").trim();
  const code = String(formData.get("code") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (!email || !code) {
    return { error: "Enter your email address and the code from your inbox.", message: null };
  }

  if (password.length < 8) {
    return { error: "Password must be at least 8 characters long.", message: null };
  }

  if (password !== confirmPassword) {
    return { error: "Passwords do not match.", message: null };
  }

  const user = await getUserByEmail(email);
  if (!user) {
    return { error: "This code is invalid or has expired.", message: null };
  }

  const resetCode = await getLatestActivePasswordResetCode(user.id);
  if (!resetCode) {
    return { error: "This code is invalid or has expired.", message: null };
  }

  if (resetCode.attempts >= 5) {
    return { error: "This code has been locked after too many attempts.", message: null };
  }

  if (!isPasswordResetCodeValid(code, resetCode.code_hash)) {
    await incrementPasswordResetCodeAttempts(resetCode.id);
    return { error: "The code is incorrect.", message: null };
  }

  const passwordHash = await hashPassword(password);
  await updateUserPassword(user.id, passwordHash);
  await markPasswordResetCodeUsed(resetCode.id);
  await clearUserSessions(user.id);
  await createSession(user.id);

  redirect("/account?password=reset");
}

export async function updateAccountAction(
  _prevState: AccountSettingsState,
  formData: FormData
): Promise<AccountSettingsState | never> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const name = String(formData.get("name") ?? "").trim();
  const currentPassword = String(formData.get("currentPassword") ?? "");
  const newPassword = String(formData.get("newPassword") ?? "");
  const confirmNewPassword = String(formData.get("confirmNewPassword") ?? "");

  if (name.length < 2) {
    return { error: "Enter your full name.", message: null };
  }

  const hasPasswordChange = Boolean(newPassword || confirmNewPassword || currentPassword);

  if (hasPasswordChange) {
    const fullUser = await getUserByIdWithPassword(user.id);
    if (!fullUser) {
      return { error: "We could not load your account.", message: null };
    }

    if (!currentPassword) {
      return { error: "Enter your current password to change it.", message: null };
    }

    const passwordValid = await verifyPassword(currentPassword, fullUser.passwordHash);
    if (!passwordValid) {
      return { error: "Current password is incorrect.", message: null };
    }

    if (newPassword.length < 8) {
      return { error: "New password must be at least 8 characters long.", message: null };
    }

    if (newPassword !== confirmNewPassword) {
      return { error: "New passwords do not match.", message: null };
    }

    await updateUserName(user.id, name);
    await updateUserPassword(user.id, await hashPassword(newPassword));
    await clearUserSessions(user.id);
    await createSession(user.id);

    return { error: null, message: "Account details and password updated." };
  }

  await updateUserName(user.id, name);
  return { error: null, message: "Account details updated." };
}

