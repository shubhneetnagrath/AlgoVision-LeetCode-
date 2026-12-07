import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

/**
 * Database access is optional at build time and in local demos. Vercel can
 * build the app without a DATABASE_URL; database-backed progress becomes
 * available as soon as the variable is configured at runtime.
 */
const globalForDb = globalThis as typeof globalThis & {
  __algoVisionPostgresPool?: Pool;
  __algoVisionDrizzle?: ReturnType<typeof drizzle>;
};

let pool: Pool | null = null;
let database: ReturnType<typeof drizzle> | null = null;

export function getDb() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) return null;

  if (database && pool) return database;

  pool =
    globalForDb.__algoVisionPostgresPool ??
    new Pool({
      connectionString: databaseUrl,
      max: 5,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
      ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : undefined,
    });

  database = globalForDb.__algoVisionDrizzle ?? drizzle(pool);

  if (process.env.NODE_ENV !== "production") {
    globalForDb.__algoVisionPostgresPool = pool;
    globalForDb.__algoVisionDrizzle = database;
  }

  return database;
}

export async function closeDb() {
  if (pool) await pool.end();
  pool = null;
  database = null;
}
