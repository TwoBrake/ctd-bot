import type { ContextMenuCommandDeniedPayload, Events } from "@sapphire/framework";
import { Listener, UserError } from "@sapphire/framework";

/* Triggers when a context menu command fails at least one condition. */
export class ContextMenuDenied extends Listener<typeof Events.ContextMenuCommandDenied> {
  /* The execution of the listener. */
  public override async run(
    { context, message: content }: UserError,
    { interaction }: ContextMenuCommandDeniedPayload
  ) {
    if (Reflect.get(Object(context), "silent")) return;

    if (interaction.deferred || interaction.replied) {
      return interaction.editReply({
        content,
        allowedMentions: { users: [interaction.user.id], roles: [] }
      });
    }

    return interaction.reply({
      content,
      allowedMentions: { users: [interaction.user.id], roles: [] },
      ephemeral: true
    });
  }
}
