import "server-only";

import { randomUUID } from "node:crypto";
import type { RowDataPacket } from "mysql2/promise";
import { getDb } from "./db";

export type UserRole = "customer" | "admin";

export type AppUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  emailVerifiedAt: Date | null;
};

export type AppUserWithPassword = AppUser & {
  passwordHash: string;
};

type UserRow = RowDataPacket & {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  email_verified_at: Date | null;
};

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function mapUser(row: UserRow): AppUser {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    emailVerifiedAt: row.email_verified_at,
  };
}

export async function getUserByEmail(email: string): Promise<AppUserWithPassword | null> {
  const normalizedEmail = normalizeEmail(email);
  const [rows] = await getDb().execute<UserRow[]>(
    `SELECT id, name, email, password_hash, role, email_verified_at
     FROM users
     WHERE email = ?
     LIMIT 1`,
    [normalizedEmail]
  );

  const row = rows[0];
  if (!row) return null;

  return {
    ...mapUser(row),
    passwordHash: row.password_hash,
  };
}

export async function getUserById(userId: string): Promise<AppUser | null> {
  const [rows] = await getDb().execute<UserRow[]>(
    `SELECT id, name, email, password_hash, role, email_verified_at
     FROM users
     WHERE id = ?
     LIMIT 1`,
    [userId]
  );

  const row = rows[0];
  return row ? mapUser(row) : null;
}

export async function getUserByIdWithPassword(userId: string): Promise<AppUserWithPassword | null> {
  const [rows] = await getDb().execute<UserRow[]>(
    `SELECT id, name, email, password_hash, role, email_verified_at
     FROM users
     WHERE id = ?
     LIMIT 1`,
    [userId]
  );

  const row = rows[0];
  if (!row) return null;

  return {
    ...mapUser(row),
    passwordHash: row.password_hash,
  };
}

export async function markUserEmailVerified(userId: string): Promise<void> {
  await getDb().execute(`UPDATE users SET email_verified_at = NOW(6) WHERE id = ?`, [userId]);
}

export async function createUser(input: {
  name: string;
  email: string;
  passwordHash: string;
  role?: UserRole;
}): Promise<AppUser> {
  const userId = randomUUID();
  const normalizedEmail = normalizeEmail(input.email);
  const role = input.role ?? "customer";

  await getDb().execute(
    `INSERT INTO users (id, name, email, password_hash, role)
     VALUES (?, ?, ?, ?, ?)`,
    [userId, input.name.trim(), normalizedEmail, input.passwordHash, role]
  );

  return {
    id: userId,
    name: input.name.trim(),
    email: normalizedEmail,
    role,
    emailVerifiedAt: null,
  };
}

export async function updateUserRole(userId: string, role: UserRole): Promise<void> {
  await getDb().execute(`UPDATE users SET role = ? WHERE id = ?`, [role, userId]);
}

export async function updateUserName(userId: string, name: string): Promise<void> {
  await getDb().execute(`UPDATE users SET name = ? WHERE id = ?`, [name.trim(), userId]);
}

export async function updateUserPassword(userId: string, passwordHash: string): Promise<void> {
  await getDb().execute(`UPDATE users SET password_hash = ? WHERE id = ?`, [passwordHash, userId]);
}

export async function linkOrdersToUser(userId: string, email: string): Promise<void> {
  const normalizedEmail = normalizeEmail(email);
  await getDb().execute(
    `UPDATE orders
     SET user_id = ?
     WHERE customer_email = ?
       AND (user_id IS NULL OR user_id = '')`,
    [userId, normalizedEmail]
  );
}
