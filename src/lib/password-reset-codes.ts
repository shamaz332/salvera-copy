import "server-only";

import { createHash, randomInt, randomUUID } from "node:crypto";
import type { RowDataPacket } from "mysql2/promise";
import { getDb } from "./db";
import { sendPasswordResetCodeEmail } from "./mailer";
import { getUserByEmail } from "./users";

const RESET_CODE_LIFETIME_MS = 1000 * 60 * 60;

type PasswordResetCodeRow = RowDataPacket & {
  id: string;
  user_id: string;
  code_hash: string;
  expires_at: Date;
  attempts: number;
  used_at: Date | null;
};

function hashCode(code: string): string {
  return createHash("sha256").update(code).digest("hex");
}

function generateCode(): string {
  return randomInt(0, 1_000_000).toString().padStart(6, "0");
}

export async function createAndSendPasswordResetCode(email: string): Promise<boolean> {
  const user = await getUserByEmail(email);
  if (!user) return false;

  const code = generateCode();
  const codeHash = hashCode(code);
  const expiresAt = new Date(Date.now() + RESET_CODE_LIFETIME_MS);

  await getDb().execute(`DELETE FROM password_reset_codes WHERE user_id = ? AND used_at IS NULL`, [user.id]);

  await getDb().execute(
    `INSERT INTO password_reset_codes (id, user_id, code_hash, expires_at, attempts)
     VALUES (?, ?, ?, ?, 0)`,
    [randomUUID(), user.id, codeHash, expiresAt]
  );

  await sendPasswordResetCodeEmail({ to: user.email, name: user.name, code });
  return true;
}

export async function getLatestActivePasswordResetCode(userId: string): Promise<PasswordResetCodeRow | null> {
  const [rows] = await getDb().execute<PasswordResetCodeRow[]>(
    `SELECT id, user_id, code_hash, expires_at, attempts, used_at
     FROM password_reset_codes
     WHERE user_id = ?
       AND expires_at > NOW()
       AND used_at IS NULL
     ORDER BY created_at DESC
     LIMIT 1`,
    [userId]
  );

  return rows[0] ?? null;
}

export async function incrementPasswordResetCodeAttempts(resetCodeId: string): Promise<void> {
  await getDb().execute(`UPDATE password_reset_codes SET attempts = attempts + 1 WHERE id = ?`, [resetCodeId]);
}

export async function markPasswordResetCodeUsed(resetCodeId: string): Promise<void> {
  await getDb().execute(`UPDATE password_reset_codes SET used_at = NOW(6) WHERE id = ?`, [resetCodeId]);
}

export function isPasswordResetCodeValid(inputCode: string, storedHash: string): boolean {
  return hashCode(inputCode) === storedHash;
}
