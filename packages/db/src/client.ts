import { neon } from '@neondatabase/serverless';
import { drizzle as drizzleNeon } from 'drizzle-orm/neon-http';
// Environment-aware database client configuration
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

// Detect environment: Cloudflare Workers vs Node.js
function isWorkerEnvironment(): boolean {
  // Check for Worker-specific globals and absence of Node.js globals
  return (
    (typeof globalThis !== 'undefined' &&
      'navigator' in globalThis &&
      typeof process === 'undefined') ||
    (typeof globalThis !== 'undefined' &&
      'WebSocket' in globalThis &&
      !('window' in globalThis) &&
      !('global' in globalThis))
  );
}

// Get DATABASE_URL with fallback for local development
const DATABASE_URL =
  process.env.DATABASE_URL ??
  'postgresql://newsletter:password@localhost:5432/newsletter_dev?sslmode=disable';

// Create environment-appropriate database client
function createDatabaseClient() {
  if (isWorkerEnvironment()) {
    // Cloudflare Workers: Use Neon serverless (fetch-based)
    const sql = neon(DATABASE_URL);
    return drizzleNeon(sql, { schema });
  }
  // Node.js/Local: Use postgres TCP driver
  const sql = postgres(DATABASE_URL, {
    // Optimize for local development
    max: 1,
    idle_timeout: 20,
    connect_timeout: 10,
  });
  return drizzle(sql, { schema });
}

// Export the configured database client
export const db = createDatabaseClient();
export type Database = typeof db;
