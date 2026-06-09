import 'server-only';
import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import * as schema from './schema';

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  throw new Error(
    'DATABASE_URL is not set. Copy .env.example to .env.local and start the local Postgres (docker compose up -d postgres).',
  );
}

const globalForDb = globalThis as unknown as {
  pg?: ReturnType<typeof postgres>;
  bootstrapped?: boolean;
};

const sql =
  globalForDb.pg ??
  postgres(DATABASE_URL, {
    max: 10,
    idle_timeout: 30,
    prepare: false,
  });

if (process.env.NODE_ENV !== 'production') {
  globalForDb.pg = sql;
}

// Skip the schema bootstrap during `next build`. Page-data collection imports
// this module, and connecting to Postgres at build time makes the build (and
// the Docker `builder` stage) fail when no DB is reachable. The bootstrap still
// runs at runtime on first import.
const isBuildPhase = process.env.NEXT_PHASE === 'phase-production-build';

if (!globalForDb.bootstrapped && !isBuildPhase) {
  await sql.unsafe(`
    CREATE TABLE IF NOT EXISTS subscribers (
      id SERIAL PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS ratings (
      id SERIAL PRIMARY KEY,
      user_id TEXT NOT NULL,
      song_key TEXT NOT NULL,
      artist TEXT NOT NULL,
      title TEXT NOT NULL,
      vote SMALLINT NOT NULL CHECK (vote IN (1, -1)),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE UNIQUE INDEX IF NOT EXISTS uniq_user_song ON ratings(user_id, song_key);
    CREATE INDEX IF NOT EXISTS ratings_song_idx ON ratings(song_key);
  `);
  globalForDb.bootstrapped = true;
}

export const db = drizzle(sql, { schema });
