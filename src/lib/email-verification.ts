import "server-only";

import { createHash, randomInt, randomUUID } from "node:crypto";
import type { RowDataPacket } from "mysql2/promise";
import { getDb } from "./db";
import { sendVerificationCodeEmail } from "./mailer";
import { getUserById } from "./users";

const VERIFICATION_CODE_LIFETIME_MS = 1000 * 60 * 60;

type EmailVerificationCodeRow = RowDataPacket & {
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

export async function createAndSendVerificationCode(userId: string): Promise<void> {
  const user = await getUserById(userId);
  if (!user) return;

  const code = generateCode();
  const codeHash = hashCode(code);
  const expiresAt = new Date(Date.now() + VERIFICATION_CODE_LIFETIME_MS);

  await getDb().execute(`DELETE FROM email_verification_codes WHERE user_id = ? AND used_at IS NULL`, [user.id]);

  await getDb().execute(
    `INSERT INTO email_verification_codes (id, user_id, code_hash, expires_at, attempts)
     VALUES (?, ?, ?, ?, 0)`,
    [randomUUID(), user.id, codeHash, expiresAt]
  );

  await sendVerificationCodeEmail({ to: user.email, name: user.name, code });
}

export async function getLatestActiveVerificationCode(userId: string): Promise<EmailVerificationCodeRow | null> {
  const [rows] = await getDb().execute<EmailVerificationCodeRow[]>(
    `SELECT id, user_id, code_hash, expires_at, attempts, used_at
     FROM email_verification_codes
     WHERE user_id = ?
       AND expires_at > NOW()
       AND used_at IS NULL
     ORDER BY created_at DESC
     LIMIT 1`,
    [userId]
  );

  return rows[0] ?? null;
}

export async function incrementVerificationCodeAttempts(codeId: string): Promise<void> {
  await getDb().execute(`UPDATE email_verification_codes SET attempts = attempts + 1 WHERE id = ?`, [codeId]);
}

export async function markVerificationCodeUsed(codeId: string): Promise<void> {
  await getDb().execute(`UPDATE email_verification_codes SET used_at = NOW(6) WHERE id = ?`, [codeId]);
}

export function isVerificationCodeValid(inputCode: string, storedHash: string): boolean {
  return hashCode(inputCode) === storedHash;
}
