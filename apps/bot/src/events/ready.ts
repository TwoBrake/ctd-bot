// Resources
import { Events, Listener } from "@sapphire/framework";
import { ActivityType } from "discord.js";
import consola from "consola";
import { ApplyOptions } from "@sapphire/decorators";

/* The logic for handling the bot's startup sequence. */
@ApplyOptions<Listener.Options>({
  event: Events.ClientReady,
  once: true
})
export class ClientReady extends Listener<typeof Events.ClientReady> {
  /* The execution of the event. */
  public override run() {
    /* Set client ID at runtime. */
    this.container.client.id ??= this.container.client.user?.id ?? null;

    /* Set the bot's activity. */
    this.container.client.user?.setActivity({
      type: ActivityType.Custom,
      name: "200 Roentgen?"
    });

    /* Inform console of connected bot account. */
    const user = this.container.client.user;
    if (user) {
      consola.success(`Successfully logged into client '${user.username}'.`);
    } else {
      consola.warn(
        "Successfully connected to Discord API, but failed to retrieve bot application information."
      );
    }
  }
}
