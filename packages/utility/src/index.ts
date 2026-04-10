// Resources
import { OpenCloud } from "@relatiohq/opencloud";
import { env } from "./lib/env";
import type { Nullable, RobloxProfile } from "./types";
import { db, member, eq } from "@bot/database";
import ky from "ky";
import Redis from "ioredis";

/* The client instance for interacting with the Roblox API. */
export const roblox = new OpenCloud({
  apiKey: env.ROBLOX_API_KEY
});

/* The client for interacting with our Redis instance. */
export const redis = new Redis(env.REDIS_URL);

/* Applies placeholders to the given string. */
export function placeholder(str: string, placeholders: Record<string, string>): string {
  for (const template of Object.keys(placeholders)) {
    str = str.replaceAll(`%${template}%`, placeholders[template] ?? "");
  }

  return str;
}

/* Fetches the linked profile to the Discord account, will return 'null' if profile is not linked. */
export async function getProfile(discordId: string): Promise<Nullable<typeof member.$inferSelect>> {
  return (await db.select().from(member).where(eq(member.discordId, discordId)))[0] ?? null;
}

export async function getRobloxProfile(accessToken: string): Promise<Nullable<RobloxProfile>> {
  return (
    (await (
      await ky.get("https://apis.roblox.com/oauth/v1/userinfo", {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      })
    ).json()) ?? null
  );
}

/* Export OAuth Helper Class */
export * from "./lib/oauth";

/* Export Environment Variables */
export { env } from "./lib/env";

/* Export Types */
export type * from "./types";

/* Export Enums */
export enum ContainerColor {
  Primary = 0x4287f5,
  Success = 0x5cb85c,
  Alert = 0xffbf00,
  Danger = 0xff0000
}
