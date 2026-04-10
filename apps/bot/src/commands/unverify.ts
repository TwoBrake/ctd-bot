// Resources
import { createContainer } from "@/lib/utility";
import { ContainerColor, roblox } from "@bot/utility";
import { ApplyOptions } from "@sapphire/decorators";
import { type ApplicationCommandRegistry, Command } from "@sapphire/framework";
import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ComponentType,
  MessageFlags,
  type ChatInputCommandInteraction
} from "discord.js";
import { getProfile } from "@bot/utility";

/* A command to unlink the user's Roblox account from their Discord account. */
@ApplyOptions<Command.Options>({
  name: "unverify",
  description:
    "Unlinks your Roblox account from the Discord account the command is being ran from.",
  preconditions: ["Verified"]
})
export class UnVerify extends Command {
  /* Register the application command to Discord's API. */
  public override registerApplicationCommands(registry: ApplicationCommandRegistry) {
    registry.registerChatInputCommand(builder =>
      builder.setName(this.name).setDescription(this.description)
    );
  }

  /* The function that executed when the application is triggered by a user. */
  public override async chatInputRun(interaction: ChatInputCommandInteraction) {
    /* Fetch Existing Profile */
    const profile = await getProfile(interaction.user.id);
    const robloxProfile = await roblox.users.get(profile?.robloxId ?? "");
    if (!profile || !robloxProfile) {
      return await interaction.reply({
        components: [
          createContainer({
            title: "Fatal Error",
            color: ContainerColor.Danger,
            components: [
              {
                type: ComponentType.TextDisplay,
                content: "Failed to retrieve profile information; please try again later."
              }
            ]
          })
        ],
        flags: [MessageFlags.Ephemeral, MessageFlags.IsComponentsV2]
      });
    }

    /* Construct Confirmation Container */
    const container = createContainer({
      title: "Unlink Account",
      color: ContainerColor.Danger,
      components: [
        {
          type: ComponentType.TextDisplay,
          content: `Are you sure you want to unlink the Roblox account [**${robloxProfile.name}**](https://roblox.com/users/${robloxProfile.id}) from this Discord account?`
        }
      ]
    });

    /* Construct Action Row */
    const row = new ActionRowBuilder<ButtonBuilder>({
      components: [
        new ButtonBuilder({
          label: "Yes",
          style: ButtonStyle.Success,
          custom_id: `UNLINK_PROFILE_${interaction.user.id}`
        }),
        new ButtonBuilder({
          label: "No",
          style: ButtonStyle.Danger,
          custom_id: `UNLINK_CANCEL`
        })
      ]
    });

    /* Send confirmation to user. */
    return await interaction.reply({
      components: [container, row],
      flags: [MessageFlags.Ephemeral, MessageFlags.IsComponentsV2]
    });
  }
}
