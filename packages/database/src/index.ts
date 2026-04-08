// Resources
import { drizzle } from "drizzle-orm/node-postgres";
import { env } from "@bot/utility/env";
import { Pool } from "pg";
import * as schema from "./structure";

/* Get database options from environment configuration. */
const {
  DATABASE_HOST,
  DATABASE_NAME,
  DATABASE_USER,
  DATABASE_PASSWORD,
  DATABASE_PORT,
  DATABASE_SECURE
} = env;

/* Initialize Database */
export const db = drizzle({
  client: new Pool({
    host: DATABASE_HOST,
    database: DATABASE_NAME,
    user: DATABASE_USER,
    password: DATABASE_PASSWORD,
    port: DATABASE_PORT,
    ssl: DATABASE_SECURE
  }),
  schema
});

/* Export ORM Utilities */
export * from "drizzle-orm";

/* Export Database Structure */
export * from "./structure";
