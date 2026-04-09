// Resources
import { watermark } from "@/lib/utility";
import { ApplyOptions } from "@sapphire/decorators";
import { Events, Listener } from "@sapphire/framework";
import {
  type Interaction,
  type CacheType,
  ContainerBuilder,
  ComponentType,
  SeparatorSpacingSize,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} from "discord.js";
import { env } from "@bot/utility/env";

/* The logic for handling the interaction of the terms agreement form. */
@ApplyOptions<Listener.Options>({
  event: Events.InteractionCreate
})
export class TermsAction extends Listener<typeof Events.InteractionCreate> {
  /* The execution of the event. */
  public override async run(interaction: Interaction<CacheType>) {
    /* Validate interaction type & ID. */
    if (!interaction.isButton() || !interaction.customId.startsWith("TOS_")) return;
    const actionType = interaction.customId.split("_")[1] as "AGREE" | "CANCEL";

    /* Separate logic based on action type. */
    if (actionType === "AGREE") {
      /* Construct Verification Container */
      const container = new ContainerBuilder({
        accent_color: 0x5cb85c,
        components: [
          {
            type: ComponentType.TextDisplay,
            content: "## User Verification"
          },
          {
            type: ComponentType.Separator,
            spacing: SeparatorSpacingSize.Small
          },
          {
            type: ComponentType.TextDisplay,
            content:
              "You are about to link your Roblox account to this account. If you already have a linked account, this will override the old one. Please click the button below to initiate the process."
          },
          watermark()
        ]
      });

      /* Construct Verification Action Row */
      const row = new ActionRowBuilder<ButtonBuilder>({
        components: [
          new ButtonBuilder({
            label: "Continue",
            style: ButtonStyle.Link,
            url: `${env.API_BASE_URL}/auth`
          })
        ]
      });

      /* Send verification information to user. */
      return await interaction.update({
        components: [container, row]
      });
    } else {
      /* Send cancellation message to user. */
      return await interaction.update({
        components: [
          new ContainerBuilder({
            accent_color: 0xff0000,
            components: [
              {
                type: ComponentType.TextDisplay,
                content: "## Action Cancelled"
              },
              {
                type: ComponentType.Separator,
                spacing: SeparatorSpacingSize.Small
              },
              {
                type: ComponentType.TextDisplay,
                content:
                  "The action was cancelled by the user, you can dismiss this message or ignore it."
              },
              watermark()
            ]
          })
        ]
      });
    }
  }
}
