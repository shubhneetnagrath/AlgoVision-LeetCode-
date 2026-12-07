import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const globalForDb = globalThis as typeof globalThis & {
  __algoVisionPostgresPool?: Pool;
};

function createPool(): Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is not configured. Add a PostgreSQL connection string to your deployment environment.",
    );
  }

  return new Pool({
    connectionString,
    max: Number(process.env.DB_POOL_MAX ?? 10),
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
    allowExitOnIdle: process.env.NODE_ENV !== "production",
  });
}

export const pool =
  globalForDb.__algoVisionPostgresPool ?? createPool();

if (process.env.NODE_ENV !== "production") {
  globalForDb.__algoVisionPostgresPool = pool;
}

export const db = drizzle(pool);
