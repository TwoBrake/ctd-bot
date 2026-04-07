// Resources
import { watermark } from "@/lib/utility";
import { ApplyOptions } from "@sapphire/decorators";
import {
  Listener,
  Events,
  type UserError,
  type ChatInputCommandDeniedPayload
} from "@sapphire/framework";
import consola from "consola";
import { ComponentType, ContainerBuilder, MessageFlags, SeparatorSpacingSize } from "discord.js";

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
    const response = new ContainerBuilder({
      accent_color: 0xff0000,
      components: [
        {
          type: ComponentType.TextDisplay,
          content: "## Fatal Error"
        },
        {
          type: ComponentType.Separator,
          spacing: SeparatorSpacingSize.Small
        },
        {
          type: ComponentType.TextDisplay,
          content: message
        },
        watermark()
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

// import type { ChatInputCommandDeniedPayload, Events } from "@sapphire/framework";
// import { Listener, UserError } from "@sapphire/framework";

// export class UserEvent extends Listener<typeof Events.ChatInputCommandDenied> {
//   public override async run(
//     { context, message: content }: UserError,
//     { interaction }: ChatInputCommandDeniedPayload
//   ) {
//     // `context: { silent: true }` should make UserError silent:
//     // Use cases for this are for example permissions error when running the `eval` command.
//     if (Reflect.get(Object(context), "silent")) return;

//     if (interaction.deferred || interaction.replied) {
//       return interaction.editReply({
//         content,
//         allowedMentions: { users: [interaction.user.id], roles: [] }
//       });
//     }

//     return interaction.reply({
//       content,
//       allowedMentions: { users: [interaction.user.id], roles: [] },
//       ephemeral: true
//     });
//   }
// }
