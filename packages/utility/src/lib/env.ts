// Resources
import { z } from "zod";
import { createEnv } from "@t3-oss/env-core";
import { config } from "dotenv";
import path from "path";

/* Load default environment variable location. */
load("../../.env");

/* Environment variables within the application. */
export const env = createEnv({
  server: {
    /* Database Options */
    DATABASE_HOST: z.string(),
    DATABASE_NAME: z.string(),
    DATABASE_USER: z.string(),
    DATABASE_PASSWORD: z.string(),
    DATABASE_PORT: z.coerce.number(),
    DATABASE_SECURE: z.coerce.boolean(),
    /* Redis */
    REDIS_URL: z.url(),
    /* Discord Application */
    DISCORD_BOT_TOKEN: z.string(),
    DISCORD_OAUTH_CLIENT_ID: z.string(),
    DISCORD_OAUTH_CLIENT_SECRET: z.string(),
    DISCORD_SERVER_INVITE_URL: z.url(),
    DISCORD_PRIMARY_SERVER_ID: z.string(),
    /* Roblox Application */
    ROBLOX_API_KEY: z.string(),
    ROBLOX_UNIVERSE_ID: z.coerce.number(),
    ROBLOX_EXPERIENCE_ID: z.coerce.number(),
    ROBLOX_OAUTH_CLIENT_ID: z.string(),
    ROBLOX_OAUTH_CLIENT_SECRET: z.string(),
    /* Internal Options */
    DEVELOPMENT_GUILDS: z.string().regex(/^\d+(,\d+)*$/, { error: "Invalid list format." }),
    NODE_ENV: z.enum(["production", "development"]),
    /* Bot Settings */
    BOT_OWNERS: z.string(),
    BOT_STATUS: z.string(),
    BOT_STATUS_UPDATE_INTERVAL: z.coerce.number(),
    NEW_MEMBER_WELCOME_ENABLED: z.coerce.boolean(),
    NEW_MEMBER_WELCOME_MESSAGE: z.string(),
    BANNER_CHANNEL: z.string(),
    SUPPORT_URL: z.url(),
    MEMBER_VERIFIED_ROLE: z.string(),
    MEMBER_VERIFIED_USERNAME: z.string(),
    /* API Settings */
    API_PORT: z.coerce.number(),
    API_BASE_URL: z.url(),
    API_MEMORY_CLEANUP_INTERVAL: z.coerce.number() // Uses Minutes
  },
  runtimeEnv: process.env,
  emptyStringAsUndefined: true
});

/* A utility for loading environment variables from the specified path. */
export function load(location: string) {
  config({
    quiet: true,
    path: path.resolve(process.cwd(), location)
  });
}
