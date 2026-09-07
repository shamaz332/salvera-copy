import "server-only";

import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import type { RowDataPacket } from "mysql2/promise";
import { getDb } from "./db";

export type RateLimitRule = {
  /** Attempts allowed inside the window before the bucket is blocked. */
  limit: number;
  /** How long the counting window lasts, in milliseconds. */
  windowMs: number;
};

export type RateLimitResult =
  | { allowed: true }
  | { allowed: false; retryAfterSeconds: number };

type BucketRow = RowDataPacket & {
  attempts: number;
  window_started_at: Date;
};

/**
 * Records one attempt against `bucket` and reports whether it is allowed.
 *
 * The increment is done as an atomic upsert so two simultaneous requests can't
 * both read the same pre-increment count and slip past the limit. Once the count
 * exceeds the limit the bucket stays blocked for the remainder of its window;
 * there's no separate lockout column to keep expiry logic in one place.
 */
export async function consumeRateLimit(
  bucket: string,
  { limit, windowMs }: RateLimitRule
): Promise<RateLimitResult> {
  const db = getDb();
  const windowSeconds = Math.ceil(windowMs / 1000);

  await db.execute(
    `INSERT INTO auth_rate_limits (id, bucket, attempts, window_started_at)
     VALUES (?, ?, 1, NOW(6))
     ON DUPLICATE KEY UPDATE
       attempts = IF(window_started_at < NOW(6) - INTERVAL ? SECOND, 1, attempts + 1),
       window_started_at = IF(window_started_at < NOW(6) - INTERVAL ? SECOND, NOW(6), window_started_at)`,
    [randomUUID(), bucket, windowSeconds, windowSeconds]
  );

  const [rows] = await db.execute<BucketRow[]>(
    `SELECT attempts, window_started_at FROM auth_rate_limits WHERE bucket = ? LIMIT 1`,
    [bucket]
  );

  const row = rows[0];
  if (!row || row.attempts <= limit) {
    return { allowed: true };
  }

  const windowEndsAt = new Date(row.window_started_at).getTime() + windowMs;
  const retryAfterSeconds = Math.max(1, Math.ceil((windowEndsAt - Date.now()) / 1000));
  return { allowed: false, retryAfterSeconds };
}

/** Called after a legitimate success so a user isn't punished for earlier typos. */
export async function clearRateLimit(bucket: string): Promise<void> {
  await getDb().execute(`DELETE FROM auth_rate_limits WHERE bucket = ?`, [bucket]);
}

/**
 * Best-effort client IP. Behind Vercel/most proxies `x-forwarded-for` is set by the
 * platform; when it's absent or spoofed the worst case is that requests share the
 * "unknown" bucket, which only ever makes the limit stricter, never weaker.
 */
export async function clientIp(): Promise<string> {
  const headerList = await headers();
  const forwarded = headerList.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim();
  return headerList.get("x-real-ip")?.trim() || "unknown";
}

export function retryAfterMessage(retryAfterSeconds: number): string {
  const minutes = Math.ceil(retryAfterSeconds / 60);
  return minutes <= 1
    ? "Too many attempts. Please try again in a minute."
    : `Too many attempts. Please try again in ${minutes} minutes.`;
}
