import mysql from "mysql2/promise";
import { randomBytes, randomUUID, scryptSync } from "node:crypto";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required env var: ${name}`);
  return value;
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return [`scrypt`, salt, hash].join("$");
}

async function run() {
  const pool = mysql.createPool(requireEnv("DATABASE_URL"));
  const name = requireEnv("ADMIN_NAME").trim();
  const email = normalizeEmail(requireEnv("ADMIN_EMAIL"));
  const password = requireEnv("ADMIN_PASSWORD");
  const passwordHash = hashPassword(password);

  await pool.execute(
    `INSERT INTO users (id, name, email, password_hash, role, email_verified_at)
     VALUES (?, ?, ?, ?, 'admin', NOW(6))
     ON DUPLICATE KEY UPDATE
       name = VALUES(name),
       password_hash = VALUES(password_hash),
       role = 'admin',
       email_verified_at = COALESCE(email_verified_at, NOW(6))`,
    [randomUUID(), name, email, passwordHash]
  );

  await pool.end();
  console.log(`Admin account ready for ${email}`);
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
