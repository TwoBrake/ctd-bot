// Resources
import { Listener, type ContextMenuCommandSuccessPayload } from "@sapphire/framework";
import consola from "consola";

/* Triggers when a context menu command passes all conditions. */
export class ContextMenuAccepted extends Listener {
  /* The execution of the listener. */
  public override run(payload: ContextMenuCommandSuccessPayload) {
    consola.info(`${payload.interaction.user.globalName} executed /${payload.command.name}`);
  }

  public override onLoad() {
    return super.onLoad();
  }
}
