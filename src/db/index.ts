import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

if (!process.env.DATABASE_URL) {
  // In development, provide an informative error if DATABASE_URL is missing
  console.warn("⚠️ DATABASE_URL is not set. Please configure your Neon DB connection string in .env.local");
}

const sql = neon(process.env.DATABASE_URL || "postgresql://postgres:postgres@localhost:5432/kafaa");
export const db = drizzle(sql, { schema });

export type DbClient = typeof db;
