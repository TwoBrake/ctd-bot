// Resources
import { OpenCloud } from "@relatiohq/opencloud";
import { env } from "./env";

/* The client instance for interacting with the Roblox API. */
export const roblox = new OpenCloud({
  apiKey: env.ROBLOX_API_KEY
});

/* Applies placeholders to the given string. */
export function placeholder(str: string, placeholders: Record<string, string>): string {
  const templates = Object.keys(placeholders);

  for (const template in templates) {
    str = str.replace(`%${template}%`, placeholders[template] ?? "");
  }

  return str;
}

/* Export Types */
export type * from "./types";
