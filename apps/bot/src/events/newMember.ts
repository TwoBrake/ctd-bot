// Resources
import { ApplyOptions } from "@sapphire/decorators";
import { Events, Listener } from "@sapphire/framework";
import type { GuildMember } from "discord.js";
import { placeholder } from "@bot/utility";
import { env } from "@bot/utility/env";

/* Triggers when a new member is added to the server. */
@ApplyOptions<Listener.Options>({
  event: Events.GuildMemberAdd
})
export class NewMember extends Listener<typeof Events.GuildMemberAdd> {
  /* The execution of the listener. */
  public override run(member: GuildMember) {
    if (!env.NEW_MEMBER_WELCOME_ENABLED) return;

    member.send(
      placeholder(env.NEW_MEMBER_WELCOME_MESSAGE, {
        username: member.user.globalName ?? "unknown"
      })
    );
  }
}
