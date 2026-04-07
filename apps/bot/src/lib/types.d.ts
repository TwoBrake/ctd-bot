// Resources
import type { ClientUser } from "discord.js";

/* A set of configuration options for the application. */
export interface BotConfiguration {
  watermark: ConfigurationFunction<string>;
}

/* A configuration function that either allows providing a base value function which provides data or a response. */
export type ConfigurationFunction<Response> = ((bot: ClientUser) => Response) | Response;
