// Resources
import { createContainer } from "@/lib/utility";
import { ContainerColor } from "@bot/utility";
import { ApplyOptions } from "@sapphire/decorators";
import {
  Listener,
  Events,
  type UserError,
  type ChatInputCommandDeniedPayload
} from "@sapphire/framework";
import consola from "consola";
import { ComponentType, MessageFlags } from "discord.js";

/* Trigger when a command is denied by a precondition. */
@ApplyOptions<Listener.Options>({
  event: Events.ChatInputCommandDenied
})
export class CommandDenied extends Listener<typeof Events.ChatInputCommandDenied> {
  /* The execution of the listener. */
  public override async run(
    { message }: UserError,
    { interaction, command }: ChatInputCommandDeniedPayload
  ) {
    /* Inform console of command requirements failure. */
    consola.fail(
      `Command '/${command.name}' failed for '${interaction.user.globalName}' for reason '${message}'.`
    );

    /* Construct error display component. */
    const response = createContainer({
      title: "Fatal Error",
      color: ContainerColor.Danger,
      components: [
        {
          type: ComponentType.TextDisplay,
          content: message
        }
      ]
    });

    /* If message has already been sent, edit it instead of sending a new one. */
    if (interaction.deferred || interaction.replied) {
      return await interaction.editReply({
        components: [response],
        flags: [MessageFlags.IsComponentsV2]
      });
    }

    /* Send the error message to the client. */
    return await interaction.reply({
      components: [response],
      flags: [MessageFlags.Ephemeral, MessageFlags.IsComponentsV2]
    });
  }
}
