// Resources
import { ApplyOptions } from "@sapphire/decorators";
import { Events, Listener, type ChatInputCommandSuccessPayload } from "@sapphire/framework";
import consola from "consola";

/* Trigger when a command passes all conditions. */
@ApplyOptions<Listener.Options>({
  event: Events.ChatInputCommandSuccess
})
export class CommandAccepted extends Listener<typeof Events.ChatInputCommandSuccess> {
  /* The execution of the listener. */
  public override run(payload: ChatInputCommandSuccessPayload) {
    consola.info(
      `${payload.interaction.user.globalName} executed '/${payload.command.name}' successfully.`
    );
  }
}
