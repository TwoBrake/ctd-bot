// Resources
import {
  SapphireClient,
  ApplicationCommandRegistries,
  RegisterBehavior,
  LogLevel
} from "@sapphire/framework";
import { GatewayIntentBits } from "discord.js";
import { env } from "@bot/utility";
import path from "path";

/* Make slash command override each other. */
ApplicationCommandRegistries.setDefaultBehaviorWhenNotIdentical(RegisterBehavior.BulkOverwrite);

/* If using a development environment, load application commands to development guilds. */
if (env.NODE_ENV === "development") {
  ApplicationCommandRegistries.setDefaultGuildIds(env.DEVELOPMENT_GUILDS.split(","));
}

/* The Discord bot client instance. */
const client = new SapphireClient({
  logger: {
    level: LogLevel.Warn
  },
  intents: [
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.Guilds,
    GatewayIntentBits.MessageContent
  ]
});

/* Register events in the custom directory. */
client.stores.get("listeners").registerPath(path.join(import.meta.dirname, "events"));

/* Register preconditions in custom directory. */
client.stores.get("preconditions").registerPath(path.join(import.meta.dirname, "conditions"));

/* Attempts to login to the bot account. */
async function main() {
  try {
    await client.login(env.DISCORD_BOT_TOKEN);
  } catch (error) {
    client.logger.fatal(error);
    await client.destroy();
    process.exit(1);
  }
}

/* Modify precondition types for the framework. */
declare module "@sapphire/framework" {
  interface Preconditions {
    OwnerOnly: never;
    Verified: never;
    Unverified: never;
  }
}

/* Invoke the main program. */
void main();
