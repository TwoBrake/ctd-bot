import { Listener, type ContextMenuCommandSuccessPayload } from "@sapphire/framework";

export class UserListener extends Listener {
  public override run(payload: ContextMenuCommandSuccessPayload) {
    console.log(`${payload.interaction.user.globalName} executed /${payload.command.name}`);
  }

  public override onLoad() {
    return super.onLoad();
  }
}
