// Resources
import { pgTable, text } from "drizzle-orm/pg-core";

/* An entry that is stored for each Discord member after they verify. */
export const member = pgTable("members", {
  discordId: text("discord_id").unique().primaryKey(),
  robloxId: text("roblox_id").unique(),
  refreshToken: text("refresh_token"),
  accessToken: text("access_token")
});
