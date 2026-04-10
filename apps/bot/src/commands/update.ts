// Resources
import { ApplyOptions } from "@sapphire/decorators";
import { ApplicationCommandRegistry, Command } from "@sapphire/framework";
import {
  ApplicationCommandType,
  ChatInputCommandInteraction,
  ComponentType,
  MessageFlags,
  User
} from "discord.js";
import { createContainer, updateProfile } from "@/lib/utility";
import { ContainerColor, env } from "@bot/utility";

/* A command that updates the Discord user with their linked Roblox account if possible. */
@ApplyOptions<Command.Options>({
  name: "update",
  description: "Updates the given user with their linked Roblox account."
})
export class Update extends Command {
  /* Register the application command to Discord's API. */
  public override registerApplicationCommands(registry: ApplicationCommandRegistry) {
    registry.registerChatInputCommand(builder =>
      builder
        .setName(this.name)
        .setDescription(this.description)
        .addUserOption(option => option.setName("user").setDescription("The user to update."))
    );

    registry.registerContextMenuCommand(builder =>
      builder.setName(this.name).setType(ApplicationCommandType.User)
    );
  }

  /* The function that executed when the application is triggered by a user. */
  public override async chatInputRun(interaction: ChatInputCommandInteraction) {
    /* Fetch options from slash command. */
    const target = interaction.options.getUser("user", false) ?? interaction.user;
    if (target.id === interaction.guild?.ownerId) {
      return await interaction.reply({
        components: [
          createContainer({
            title: "Fatal Error",
            color: ContainerColor.Danger,
            components: [
              {
                type: ComponentType.TextDisplay,
                content: `I am unable to perform the update functionality I normally can on <@${target.id}> since they are the guild owner. This is strictly a permission limitation.`
              }
            ]
          })
        ],
        flags: [MessageFlags.Ephemeral, MessageFlags.IsComponentsV2]
      });
    }

    /* Run validation logic. */
    const error = this.validate(target);
    if (error) {
      return await interaction.reply({ content: error, flags: [MessageFlags.Ephemeral] });
    }

    /* Fetch Base Guild */
    const guild = this.container.client.guilds.cache.get(env.DISCORD_PRIMARY_SERVER_ID);

    /* Fetch & Validate Guild Member */
    const member = guild?.members.cache.get(target.id);
    if (member) {
      await updateProfile(member);
    } else {
      return await interaction.reply("no");
    }

    /* If all succeeds, inform user. */
    return await interaction.reply("good");
  }

  /* Internal temporary validation logic. */
  private validate(user: User): string | undefined {
    if (user.id === this.container.client.user?.id) {
      return "I don't have a Roblox account silly, I'm not a human!";
    }
  }
}
