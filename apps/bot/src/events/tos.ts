// Resources
import { createContainer } from "@/lib/utility";
import { ApplyOptions } from "@sapphire/decorators";
import { Events, Listener } from "@sapphire/framework";
import {
  type Interaction,
  type CacheType,
  ComponentType,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} from "discord.js";
import { ContainerColor, env } from "@bot/utility";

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
      const container = createContainer({
        title: "User Verification",
        color: ContainerColor.Success,
        components: [
          {
            type: ComponentType.TextDisplay,
            content:
              "You are about to link your Roblox account to this account. If you already have a linked account, this will override the old one. Please click the button below to initiate the process."
          }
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
          createContainer({
            title: "Action Cancelled",
            color: ContainerColor.Danger,
            components: [
              {
                type: ComponentType.TextDisplay,
                content:
                  "The action was cancelled by the user, you can dismiss this message or ignore it."
              }
            ]
          })
        ]
      });
    }
  }
}
