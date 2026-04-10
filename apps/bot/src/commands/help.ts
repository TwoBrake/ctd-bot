// Resources
import { ApplicationCommandRegistry, Command } from "@sapphire/framework";
import { ApplyOptions } from "@sapphire/decorators";
import {
  ButtonStyle,
  ComponentType,
  MessageFlags,
  type APIComponentInContainer,
  type ChatInputCommandInteraction
} from "discord.js";
import { createContainer } from "@/lib/utility";
import { env } from "@bot/utility";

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
    const container = createContainer({
      title: {
        content: "Helpful Information",
        accessory: {
          type: ComponentType.Button,
          label: "Get Help",
          style: ButtonStyle.Link,
          url: env.SUPPORT_URL
        }
      },
      components: [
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
        }) as APIComponentInContainer[])
      ]
    });

    return await interaction.reply({
      components: [container],
      flags: [MessageFlags.IsComponentsV2, MessageFlags.Ephemeral]
    });
  }
}
