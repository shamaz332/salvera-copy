import "server-only";

import mysql, { type Pool } from "mysql2/promise";

let pool: Pool | null = null;

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required env var: ${name}`);
  return value;
}

export function getDb(): Pool {
  if (!pool) {
    const connectionString = requireEnv("DATABASE_URL");
    pool = mysql.createPool(connectionString);
  }

  return pool;
}
