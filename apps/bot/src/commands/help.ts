// Resources
import { ApplicationCommandRegistry, Command } from "@sapphire/framework";
import { ApplyOptions } from "@sapphire/decorators";
import {
  ButtonStyle,
  ComponentType,
  ContainerBuilder,
  MessageFlags,
  SeparatorSpacingSize,
  type APIComponentInContainer,
  type ChatInputCommandInteraction
} from "discord.js";
import { watermark } from "@/lib/utility";
import { env } from "@bot/utility/env";

/* The command that displays helpful information about commands to the user. */
@ApplyOptions<Command.Options>({
  name: "help",
  description: "The base help command to show you how to use commands."
})
export class Help extends Command {
  /* Register the application command to Discord's API. */
  public override registerApplicationCommands(registry: ApplicationCommandRegistry) {
    registry.registerChatInputCommand(builder =>
      builder.setName(this.name).setDescription(this.description)
    );
  }

  /* The function that executed when the application is triggered by a user. */
  public override async chatInputRun(interaction: ChatInputCommandInteraction) {
    /* Fetch all command details. */
    const commands = this.container.stores
      .get("commands")
      .map(({ name, description, applicationCommandRegistry }) => ({
        name,
        description,
        registry: applicationCommandRegistry
      }));

    /* Create container to send to user. */
    const container = new ContainerBuilder({
      components: [
        {
          type: ComponentType.Section,
          components: [
            {
              type: ComponentType.TextDisplay,
              content: "## Helpful Information"
            }
          ],
          accessory: {
            type: ComponentType.Button,
            style: ButtonStyle.Link,
            label: "Get Support",
            url: env.SUPPORT_URL
          }
        },
        {
          type: ComponentType.Separator,
          spacing: SeparatorSpacingSize.Small
        },
        {
          type: ComponentType.TextDisplay,
          content:
            "A set of commands that can be used with the system. You can also view information for these commands by typing `/` in chat."
        },
        ...(commands.map(cmd => {
          const globalId = [...cmd.registry.globalChatInputCommandIds][0];
          const devId = [
            ...(cmd.registry.guildIdToChatInputCommandIds.get(interaction.guild?.id ?? "") ?? [])
          ][0];
          const reference =
            globalId || devId ? `</${cmd.name}:${globalId ?? devId}>` : `${"`"}/${cmd.name}${"`"}`;

          return {
            type: ComponentType.TextDisplay,
            content: `${reference} — ${cmd.description}`
          };
        }) as APIComponentInContainer[]),
        watermark()
      ]
    });

    return await interaction.reply({
      components: [container],
      flags: [MessageFlags.IsComponentsV2, MessageFlags.Ephemeral]
    });
  }
}
