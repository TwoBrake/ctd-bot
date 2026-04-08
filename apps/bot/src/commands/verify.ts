// Resources
import { watermark } from "@/lib/utility";
import { ApplyOptions } from "@sapphire/decorators";
import { type ApplicationCommandRegistry, Command } from "@sapphire/framework";
import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ComponentType,
  ContainerBuilder,
  MessageFlags,
  SeparatorSpacingSize,
  type ChatInputCommandInteraction
} from "discord.js";

// TODO: Set precondition 'Unverified' to make sure only unverified users can run the command.
/* Allows the user to linked their Roblox account to the Discord account running the command. */
@ApplyOptions<Command.Options>({
  name: "verify",
  description: "Link your Roblox account with your Discord account securely."
})
export class Verify extends Command {
  /* Register the application command to Discord's API. */
  public override registerApplicationCommands(registry: ApplicationCommandRegistry) {
    registry.registerChatInputCommand(builder =>
      builder.setName(this.name).setDescription(this.description)
    );
  }

  /* The function that executed when the application is triggered by a user. */
  public override async chatInputRun(interaction: ChatInputCommandInteraction) {
    /* Construct the agreement container. */
    const tos = new ContainerBuilder({
      components: [
        {
          type: ComponentType.TextDisplay,
          content: "## Verification & Services Agreement"
        },
        {
          type: ComponentType.Separator,
          spacing: SeparatorSpacingSize.Small
        },
        {
          type: ComponentType.TextDisplay,
          content:
            "To make our services accessible to you, we must collect a specific set of data during the verification process. The following data is collected:"
        },
        {
          type: ComponentType.TextDisplay,
          content:
            "- Discord ID\n- Discord OAuth Access Token\n- Discord OAuth Refresh Token\n- Roblox ID\n- Roblox OAuth Access Token\n- Roblox OAuth Refresh Token"
        },
        {
          type: ComponentType.TextDisplay,
          content:
            "The information above is stored in a secure database and is modified whenever the verification process is retriggered, or your user becomes unverified."
        },
        {
          type: ComponentType.TextDisplay,
          content:
            "If you are not okay with any of the information above from being collected, please click 'Cancel' below to abort the verification process."
        },
        watermark()
      ]
    });

    /* Construct the agreement confirmation buttons. */
    const row = new ActionRowBuilder<ButtonBuilder>({
      components: [
        new ButtonBuilder({
          label: "I Agree",
          style: ButtonStyle.Success,
          custom_id: "TOS_AGREE"
        }),
        new ButtonBuilder({
          label: "Cancel",
          style: ButtonStyle.Danger,
          custom_id: "TOS_CANCEL"
        })
      ]
    });

    /* Send the agreement message to the command executor. */
    return await interaction.reply({
      components: [tos, row],
      flags: [MessageFlags.Ephemeral, MessageFlags.IsComponentsV2]
    });
  }
}
