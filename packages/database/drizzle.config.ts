// Resources
import { defineConfig } from "drizzle-kit";
import { env } from "@bot/utility/env";

/* Retrieve Database Credentials */
const { DATABASE_HOST, DATABASE_NAME, DATABASE_USER, DATABASE_PASSWORD, DATABASE_PORT } = env;

/* Define Drizzle Configuration */
export default defineConfig({
  out: "./drizzle",
  schema: "./src/structure.ts",
  dialect: "postgresql",
  dbCredentials: {
    host: DATABASE_HOST,
    database: DATABASE_NAME,
    user: DATABASE_USER,
    password: DATABASE_PASSWORD,
    port: DATABASE_PORT,
    ssl: "prefer"
  }
});
