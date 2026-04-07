// Resources
import { ApplicationCommandRegistry, Command } from "@sapphire/framework";
import { ApplyOptions } from "@sapphire/decorators";
import type { ChatInputCommandInteraction } from "discord.js";

@ApplyOptions<Command.Options>({
  name: "ping",
  description: "Pong!"
})
export class UserCommand extends Command {
  public constructor(ctx: Command.LoaderContext, options: Command.Options) {
    super(ctx, { ...options });
  }

  public override registerApplicationCommands(registry: ApplicationCommandRegistry) {
    registry.registerChatInputCommand(builder =>
      builder.setName(this.name).setDescription(this.description)
    );
  }

  public override async chatInputRun(interaction: ChatInputCommandInteraction) {
    return await interaction.reply("Pong!");
  }
}
