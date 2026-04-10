// Resources
import { Events, Listener } from "@sapphire/framework";
import {
  ActionRowBuilder,
  ActivityType,
  ButtonBuilder,
  ButtonStyle,
  ComponentType,
  MessageFlags,
  TextChannel
} from "discord.js";
import consola from "consola";
import { ApplyOptions } from "@sapphire/decorators";
import { Cron } from "croner";
import { createContainer, fetchBanner } from "@/lib/utility";
import {
  placeholder,
  roblox,
  type Universe,
  type VerificationSuccess,
  env,
  ContainerColor
} from "@bot/utility";
import ky from "ky";
import { redis } from "@bot/utility";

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

    /* Subscribe to verification successes. */
    redis.subscribe("verify.success");

    /* Listen for messages from the Redis server. */
    redis.on("message", async (channel, message) => {
      if (channel === "verify.success") {
        /* Parse & assert type to message. */
        const { id, method, profileId } = JSON.parse(message) as VerificationSuccess;

        /* Attempt to retrieve member from cache. */
        const member = this.container.client.users.cache.get(id);
        if (!member) return;

        /* Fetch Roblox Profile Information */
        const profile = await roblox.users.get(profileId);

        /* Construct Success Container */
        const container = createContainer({
          title: `${method === "verified" ? "Successfully Verified" : "Profile Updated"} (${profile.id})`,
          color: method === "verified" ? ContainerColor.Success : ContainerColor.Alert,
          components: [
            {
              type: ComponentType.Section,
              components: [
                {
                  type: ComponentType.TextDisplay,
                  content: `Your current Discord account has been successfully linked to the Roblox account [**${profile.name}**](https://roblox.com/users/${profile.id}).`
                },
                {
                  type: ComponentType.TextDisplay,
                  content:
                    "If anything seems wrong with the information above, don't hesitate to contact us with a screenshot of this message."
                }
              ],
              accessory: {
                type: ComponentType.Thumbnail,
                media: {
                  url: (
                    await roblox.users.generateThumbnail(profileId, {
                      size: 420,
                      shape: "SQUARE",
                      format: "PNG"
                    })
                  ).response.imageUri
                }
              }
            }
          ]
        });

        /* Construct Interaction Row */
        const row = new ActionRowBuilder<ButtonBuilder>({
          components: [
            new ButtonBuilder({
              label: "View Profile",
              style: ButtonStyle.Link,
              url: `https://roblox.com/users/${profile.id}`
            }),
            new ButtonBuilder({
              label: "Unlink Account",
              style: ButtonStyle.Danger,
              custom_id: `UNLINK_PROFILE_${id}`
            })
          ]
        });

        /* Send verification message to user. */
        await member.send({
          components: [container, row],
          flags: [MessageFlags.IsComponentsV2]
        });
      }
    });

    /* Start cron job to refresh banner every hour. (temp 15 seconds) */
    new Cron("*/15 * * * * *", async () => {
      /* Fetch & Validate Banner */
      const banner = await fetchBanner();
      if (banner === null) return;

      /* Construct container with current banner information. */
      const container = createContainer({
        title: "⭐ Hourly Banner",
        color: ContainerColor.Primary,
        components: [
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
          {
            type: ComponentType.TextDisplay,
            content: "### `MERCHANT`"
          },
          {
            type: ComponentType.TextDisplay,
            content: banner.merchant
              .map(entry => {
                const cost = Number(entry.Cost);
                const origCost = Number(entry.OriginalCost);
                const discount =
                  entry.Cost !== entry.OriginalCost &&
                  Math.floor((1 - cost / origCost) * 100 + 0.5);

                return this.format(
                  entry.Name,
                  discount ? `$${entry.Cost} / ${discount}%` : `$${entry.Cost}`
                );
              })
              .join("\n")
          },
          {
            type: ComponentType.TextDisplay,
            content: "### `STORY LEVEL`"
          },
          {
            type: ComponentType.TextDisplay,
            content: `The current boosted story level is ${"`"}${banner.booster.Zone} ${banner.booster.Level}${"`"}.`
          }
        ]
      });

      /* Construct action row with button interactions. */
      const row = new ActionRowBuilder<ButtonBuilder>({
        components: [
          new ButtonBuilder({
            label: "Join Game",
            style: ButtonStyle.Link,
            url: `https://roblox.com/games/${env.ROBLOX_EXPERIENCE_ID}`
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
