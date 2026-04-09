// Resources
import { OpenCloud } from "@relatiohq/opencloud";
import { env } from "./env";
import type { Nullable } from "./types";
import { db, member, eq } from "@bot/database";

/* The client instance for interacting with the Roblox API. */
export const roblox = new OpenCloud({
  apiKey: env.ROBLOX_API_KEY
});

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

export * from "./oauth";

/* Export Types */
export type * from "./types";
