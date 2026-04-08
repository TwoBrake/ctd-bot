// Resources
import { OpenCloud } from "@relatiohq/opencloud";
import { env } from "./env";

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

/* Export Types */
export type * from "./types";
