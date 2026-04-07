import { Listener, LogLevel, type ContextMenuCommandSuccessPayload } from "@sapphire/framework";
import type { Logger } from "@sapphire/plugin-logger";

export class UserListener extends Listener {
  public override run(payload: ContextMenuCommandSuccessPayload) {
    console.log(`${payload.interaction.user.globalName} executed /${payload.command.name}`);
  }

  public override onLoad() {
    this.enabled = (this.container.logger as Logger).level <= LogLevel.Debug;
    return super.onLoad();
  }
}
