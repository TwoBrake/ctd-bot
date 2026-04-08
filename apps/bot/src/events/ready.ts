// Resources
import { Events, Listener } from "@sapphire/framework";
import {
  ActionRowBuilder,
  ActivityType,
  ButtonBuilder,
  ButtonStyle,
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
import { env } from "@bot/utility/env";
import { placeholder, type Universe } from "@bot/utility";
import ky from "ky";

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
    void this.updateStatus();
    setInterval(this.updateStatus, env.BOT_STATUS_UPDATE_INTERVAL * 1000);

    /* */

    /* Start cron job to refresh banner every hour. (temp 15 seconds) */
    new Cron("*/15 * * * * *", async () => {
      /* Fetch & Validate Banner */
      const banner = await fetchBanner();
      if (banner === null) return;

      /* Construct container with current banner information. */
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
            content: banner.skins.map(skin => this.format(skin.Unit, skin.Skin)).join("\n")
          },
          {
            type: ComponentType.TextDisplay,
            content: "### `CHEAP UNITS`"
          },
          {
            type: ComponentType.TextDisplay,
            content: Object.entries(banner.unitsCheap)
              .map(([rarity, name]) => this.format(String(name), rarity))
              .join("\n")
          },
          {
            type: ComponentType.TextDisplay,
            content: "### `EXPENSIVE UNITS`"
          },
          {
            type: ComponentType.TextDisplay,
            content: Object.entries(banner.unitsExpensive)
              .map(([rarity, name]) => this.format(String(name), rarity))
              .join("\n")
          },
          watermark()
        ]
      });

      /* Construct action row with button interactions. */
      const row = new ActionRowBuilder<ButtonBuilder>({
        components: [
          new ButtonBuilder({
            label: "Join Game",
            style: ButtonStyle.Link,
            url: `https://roblox.com/experiences/${env.ROBLOX_EXPERIENCE_ID}`
          })
        ]
      });

      /* Fetch the channel based on the configuration from the bot's cache. */
      const channel = this.container.client.channels.cache.get(env.BANNER_CHANNEL);
      if (!(channel instanceof TextChannel)) return;

      /* Send the container to the designated channel. */
      channel.send({
        components: [container, row],
        flags: [MessageFlags.IsComponentsV2]
      });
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

  /* Updates the bot's status to the configured value. */
  private async updateStatus() {
    /* Fetch information from game to provide to placeholder function. */
    const game = (
      await (
        await ky.get<{ data: Universe[] }>(
          `https://games.roblox.com/v1/games?universeIds=${env.ROBLOX_UNIVERSE_ID}`
        )
      ).json()
    ).data[0];
    if (!game) return;

    /* Set the bot's activity to the configured value. */
    this.container.client.user?.setActivity({
      type: ActivityType.Custom,
      name: placeholder(env.BOT_STATUS, {
        player_count: game.playing
      })
    });
  }

  /* A helper function for formatting entries in the banner container. */
  private format(first: string, second: string): string {
    return `**${first}** — ${"`"}${second}${"`"}`;
  }
}
