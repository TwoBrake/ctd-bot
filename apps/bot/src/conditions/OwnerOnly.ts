// Resources
import { Precondition } from "@sapphire/framework";
import type { ChatInputCommandInteraction } from "discord.js";
import { env } from "@bot/utility/env";

/* Validates if the command executor is a bot owner or not. */
export class OwnerOnly extends Precondition {
  /* The slash command run trigger. */
  public override chatInputRun(interaction: ChatInputCommandInteraction) {
    return env.BOT_OWNERS.split(",").includes(interaction.user.id)
      ? this.ok()
      : this.error({ message: "This command is only available to bot owners." });
  }
}

/* Modify precondition types for the framework. */
declare module "@sapphire/framework" {
  interface Preconditions {
    OwnerOnly: never;
  }
}
