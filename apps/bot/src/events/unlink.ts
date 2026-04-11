// Resources
import { createContainer, filterOutButtons } from "@/lib/utility";
import { db, eq, member } from "@bot/database";
import { ContainerColor, getProfile } from "@bot/utility";
import { ApplyOptions } from "@sapphire/decorators";
import { Events, Listener } from "@sapphire/framework";
import { type Interaction, type CacheType, ComponentType, MessageFlags } from "discord.js";

/* Listen for any account unlink events. */
@ApplyOptions<Listener.Options>({
  event: Events.InteractionCreate
})
export class Unlink extends Listener<typeof Events.InteractionCreate> {
  /* The execution of the event. */
  public override async run(interaction: Interaction<CacheType>) {
    /* Validate interaction type & ID. */
    if (!interaction.isButton() || !interaction.customId.startsWith("UNLINK_")) return;

    /* Extract Sections */
    const method = interaction.customId.split("_")[1] as "PROFILE" | "CANCEL";
    const profileId = interaction.customId.split("_")[2] as string | undefined;

    /* Separate logic based on method. */
    if (method === "PROFILE" && profileId) {
      try {
        /* Fetch & Validate Profile */
        const profile = await getProfile(profileId);
        if (!profile) return;

        /* Attempt to delete profile from database. */
        await db.delete(member).where(eq(member.discordId, profile.discordId));

        return await interaction.update({
          components: filterOutButtons(interaction.message.components, ["UNLINK_"])
        });
      } catch {
        const container = createContainer({
          title: "Fatal Error",
          color: ContainerColor.Danger,
          components: [
            {
              type: ComponentType.TextDisplay,
              content:
                "Failed to unlink your profile. This may be because you unlinked your profile another way or our services are now. You can check this by running `/verify`, otherwise feel free to contact us."
            }
          ]
        });

        /* If anything fails, let the user know. */
        const { deferred, replied } = interaction;
        if (deferred || replied) {
          return await interaction.followUp({
            components: [container],
            flags: [MessageFlags.Ephemeral, MessageFlags.IsComponentsV2]
          });
        } else {
          return await interaction.reply({
            components: [container],
            flags: [MessageFlags.Ephemeral, MessageFlags.IsComponentsV2]
          });
        }
      }
    } else {
      /* If the user chooses to cancel the unlink process, update the message. */
      return await interaction.update({
        components: [
          createContainer({
            title: "Action Cancelled",
            color: ContainerColor.Danger,
            components: [
              {
                type: ComponentType.TextDisplay,
                content: "The action was cancelled by the user."
              }
            ]
          })
        ]
      });
    }
  }
}
