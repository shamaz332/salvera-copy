import "server-only";

import { createHash, randomBytes, randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { RowDataPacket } from "mysql2/promise";
import { getDb } from "./db";
import { getUserById, type AppUser, type UserRole } from "./users";

const SESSION_COOKIE = "salvera_session";
const SESSION_LIFETIME_MS = 1000 * 60 * 60 * 24 * 30;

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function sessionCookieOptions(expiresAt: Date) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  };
}

async function getSessionUserId(token: string): Promise<string | null> {
  const tokenHash = hashToken(token);
  const [rows] = await getDb().execute<(RowDataPacket & { user_id: string })[]>(
    `SELECT user_id
     FROM sessions
     WHERE token_hash = ?
       AND expires_at > NOW()
     LIMIT 1`,
    [tokenHash]
  );

  return rows[0]?.user_id ?? null;
}

export async function getCurrentUser(): Promise<AppUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const userId = await getSessionUserId(token);
  if (!userId) return null;

  return getUserById(userId);
}

export async function createSession(userId: string): Promise<void> {
  const token = `${randomUUID()}${randomBytes(16).toString("hex")}`;
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + SESSION_LIFETIME_MS);

  await getDb().execute(
    `INSERT INTO sessions (id, user_id, token_hash, expires_at)
     VALUES (?, ?, ?, ?)`,
    [randomUUID(), userId, tokenHash, expiresAt]
  );

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, sessionCookieOptions(expiresAt));
}

export async function destroyCurrentSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;

  if (token) {
    await getDb().execute(`DELETE FROM sessions WHERE token_hash = ?`, [hashToken(token)]);
  }

  cookieStore.delete(SESSION_COOKIE);
}

export async function clearUserSessions(userId: string): Promise<void> {
  await getDb().execute(`DELETE FROM sessions WHERE user_id = ?`, [userId]);
}

export async function requireUser(role?: UserRole): Promise<AppUser> {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (role && user.role !== role) {
    redirect("/account");
  }

  return user;
}
