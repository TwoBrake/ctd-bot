// Resources
import { Precondition } from "@sapphire/framework";
import type { ChatInputCommandInteraction, ContextMenuCommandInteraction } from "discord.js";
import { isVerified } from "@/lib/utility";

/* Ensures the user executing the command has a valid account linked. */
export class Verified extends Precondition {
  private errorPayload = { message: "You must verified to execute this command." };

  /* The slash command run trigger. */
  public override async chatInputRun(interaction: ChatInputCommandInteraction) {
    return (await isVerified(interaction.user)) ? this.ok() : this.error(this.errorPayload);
  }

  /* The context menu command run trigger. */
  public override async contextMenuRun(interaction: ContextMenuCommandInteraction) {
    return (await isVerified(interaction.user)) ? this.ok() : this.error(this.errorPayload);
  }
}
