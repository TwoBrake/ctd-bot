// Resources
import { ApplyOptions } from "@sapphire/decorators";
import { ApplicationCommandRegistry, Command } from "@sapphire/framework";
import {
  ApplicationCommandType,
  ChatInputCommandInteraction,
  MessageFlags,
  User
} from "discord.js";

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
        .addUserOption(option =>
          option.setName("user").setDescription("The user to update.").setRequired(true)
        )
    );

    registry.registerContextMenuCommand(builder =>
      builder.setName(this.name).setType(ApplicationCommandType.User)
    );
  }

  /* The function that executed when the application is triggered by a user. */
  public override async chatInputRun(interaction: ChatInputCommandInteraction) {
    /* Fetch options from slash command. */
    const target = interaction.options.getUser("user", true);

    /* Run validation logic. */
    const error = this.validate(target);
    if (error) {
      return await interaction.reply({ content: error, flags: [MessageFlags.Ephemeral] });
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
