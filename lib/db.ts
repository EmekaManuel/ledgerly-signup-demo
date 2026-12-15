import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { randomBytes, scryptSync } from "node:crypto";
import { DatabaseSync } from "node:sqlite";

export interface UserRecord {
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  company: string;
  role: string | null;
  country: string | null;
  createdAt: string;
  seed: number;
}

const SEED_USERS = [
  { email: "ana.lopez@example.test", firstName: "Ana", lastName: "Lopez", phone: "+15550100", company: "Lopez Design" },
  { email: "sam.reed@example.test", firstName: "Sam", lastName: "Reed", phone: "+15550101", company: "Reed Copy" },
  { email: "kofi.mensah@example.test", firstName: "Kofi", lastName: "Mensah", phone: "+233200000101", company: "Mensah Studio" },
];

const g = globalThis as unknown as { __ledgerlyDb?: DatabaseSync };

export function db(): DatabaseSync {
  if (g.__ledgerlyDb) return g.__ledgerlyDb;
  const path = resolve(/*turbopackIgnore: true*/ process.env.DEMO_DB_PATH ?? ".data/ledgerly.db");
  mkdirSync(dirname(path), { recursive: true });
  const d = new DatabaseSync(path);
  d.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS users (
      email TEXT PRIMARY KEY,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      company TEXT NOT NULL,
      role TEXT,
      country TEXT,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL,
      seed INTEGER NOT NULL DEFAULT 0
    );
  `);
  const insert = d.prepare(
    `INSERT OR IGNORE INTO users (email, first_name, last_name, phone, company, password_hash, created_at, seed)
     VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
  );
  for (const u of SEED_USERS) insert.run(u.email, u.firstName, u.lastName, u.phone, u.company, hashPassword("Seeded!Pass1"), new Date(0).toISOString());
  g.__ledgerlyDb = d;
  return d;
}

export function hashPassword(pw: string): string {
  const salt = randomBytes(16);
  return `${salt.toString("hex")}:${scryptSync(pw, salt, 32).toString("hex")}`;
}

interface Row {
  email: string;
  first_name: string;
  last_name: string;
  phone: string;
  company: string;
  role: string | null;
  country: string | null;
  created_at: string;
  seed: number;
}

export function findUser(email: string): UserRecord | null {
  const row = db().prepare(`SELECT * FROM users WHERE email = ?`).get(email.toLowerCase()) as Row | undefined;
  if (!row) return null;
  return {
    email: row.email,
    firstName: row.first_name,
    lastName: row.last_name,
    phone: row.phone,
    company: row.company,
    role: row.role,
    country: row.country,
    createdAt: row.created_at,
    seed: row.seed,
  };
}

export function createUser(u: Omit<UserRecord, "createdAt" | "seed"> & { password: string }): "created" | "exists" {
  const res = db()
    .prepare(
      `INSERT OR IGNORE INTO users (email, first_name, last_name, phone, company, role, country, password_hash, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(u.email.toLowerCase(), u.firstName, u.lastName, u.phone, u.company, u.role, u.country, hashPassword(u.password), new Date().toISOString());
  return Number(res.changes) === 1 ? "created" : "exists";
}

/** Deletes non-seed users; optionally only those whose email contains `match` (e.g. a run id). */
export function resetUsers(match?: string): number {
  const res = match
    ? db().prepare(`DELETE FROM users WHERE seed = 0 AND instr(email, ?) > 0`).run(match.toLowerCase())
    : db().prepare(`DELETE FROM users WHERE seed = 0`).run();
  return Number(res.changes);
}

export const isDemoMode = () => process.env.DEMO_MODE === "1";
