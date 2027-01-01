import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

let dbInstance: ReturnType<typeof drizzle<typeof schema>> | null = null;

export function getDb() {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  if (!dbInstance) {
    const client = postgres(url, { prepare: false });
    dbInstance = drizzle(client, { schema });
  }
  return dbInstance;
}
