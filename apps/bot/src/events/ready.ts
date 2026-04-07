// Resources
import { Events, Listener } from "@sapphire/framework";
import {
  ActivityType,
  ComponentType,
  ContainerBuilder,
  MessageFlags,
  SeparatorSpacingSize,
  TextChannel
} from "discord.js";
import consola from "consola";
import { ApplyOptions } from "@sapphire/decorators";
import { Cron } from "croner";
import { fetchBanner, watermark } from "@/lib/utility";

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

    /* Start cron job to refresh banner every hour. (temp 15 seconds) */
    new Cron("*/15 * * * * *", async () => {
      const banner = await fetchBanner();
      if (banner === null) return;

      const container = new ContainerBuilder({
        accent_color: 0x4287f5,
        components: [
          {
            type: ComponentType.TextDisplay,
            content: "## ⭐ Hourly Banner"
          },
          {
            type: ComponentType.Separator,
            spacing: SeparatorSpacingSize.Small
          },
          {
            type: ComponentType.TextDisplay,
            content:
              "The banner has been refreshed in the game; below is a list of the updated information."
          },
          {
            type: ComponentType.TextDisplay,
            content: "### `SKINS`"
          },
          {
            type: ComponentType.TextDisplay,
            content: banner.skins
              .map(skin => `**${skin.Unit}** — ${"`"}${skin.Skin}${"`"}`)
              .join("\n")
          },
          watermark()
        ]
      });

      const channel = this.container.client.channels.cache.get(
        "1489889642781212684"
      ) as TextChannel;
      channel.send({
        components: [container],
        flags: [MessageFlags.IsComponentsV2]
      });

      console.log(banner);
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
