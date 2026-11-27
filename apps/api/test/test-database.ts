import { resolve } from 'node:path';
import { config } from 'dotenv';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { Pool } from 'pg';

const testIdentity = 'vitraflow_test';

export function getTestDatabaseUrl(): string {
  const fileEnv: Record<string, string> = {};
  config({
    path: resolve(import.meta.dirname, '../../../.env'),
    processEnv: fileEnv,
    quiet: true,
  });
  const value = process.env.TEST_DATABASE_URL ?? fileEnv.TEST_DATABASE_URL;

  try {
    const url = new URL(value ?? '');
    if (
      ['postgres:', 'postgresql:'].includes(url.protocol) &&
      ['127.0.0.1', 'localhost'].includes(url.hostname) &&
      url.username === testIdentity &&
      url.pathname === `/${testIdentity}` &&
      !url.search &&
      !url.hash
    ) {
      return url.href;
    }
  } catch {
    // Report the safety requirements without exposing the connection string.
  }

  throw new Error(
    'TEST_DATABASE_URL must explicitly target the loopback vitraflow_test database and role without URL parameters',
  );
}

export async function openTestDatabase(): Promise<Pool> {
  const pool = new Pool({
    connectionString: getTestDatabaseUrl(),
    connectionTimeoutMillis: 5_000,
  });
  try {
    const {
      rows: [identity],
    } = await pool.query<{ database: string; role: string }>(
      'SELECT current_database() AS database, session_user AS role',
    );
    if (identity?.database !== testIdentity || identity.role !== testIdentity) {
      throw new Error('PostgreSQL did not confirm the test database and role');
    }
    return pool;
  } catch (error) {
    await pool.end();
    throw error;
  }
}

export async function migrateTestDatabase(pool: Pool): Promise<void> {
  await migrate(drizzle(pool), {
    migrationsFolder: resolve(import.meta.dirname, '../drizzle'),
  });
}
