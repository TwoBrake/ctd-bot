// Resources
import { Precondition } from "@sapphire/framework";
import type { ChatInputCommandInteraction, ContextMenuCommandInteraction } from "discord.js";
import { isVerified } from "@/lib/utility";

/* Ensures the user executing the command does not have a linked profile. */
export class Unverified extends Precondition {
  private errorPayload = {
    message: "This command cannot be executed if you are already verified."
  };

  /* The slash command run trigger. */
  public override async chatInputRun(interaction: ChatInputCommandInteraction) {
    return !(await isVerified(interaction.user)) ? this.ok() : this.error(this.errorPayload);
  }

  /* The context menu command run trigger. */
  public override async contextMenuRun(interaction: ContextMenuCommandInteraction) {
    return !(await isVerified(interaction.user)) ? this.ok() : this.error(this.errorPayload);
  }
}
