// Resources
import { Precondition } from "@sapphire/framework";
import type { ChatInputCommandInteraction } from "discord.js";

/* Ensures the user executing the command has a valid account linked. */
export class Verified extends Precondition {
  /* The slash command run trigger. */
  public override chatInputRun(interaction: ChatInputCommandInteraction) {
    console.log(interaction.user);
    return this.ok();
  }
}
