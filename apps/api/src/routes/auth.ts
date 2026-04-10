// Resources
import { Hono } from "hono";
import { DiscordOAuth, RobloxOAuth, getRobloxProfile, env } from "@bot/utility";
import { db, eq, member } from "@bot/database";
import { randomUUID, type UUID } from "crypto";
import { z } from "zod";
import ky from "ky";
import { redis, type VerificationSuccess } from "@bot/utility";

interface MemoryStoreEntry {
  timestamp: number;
  access_token?: string;
}

/* Query Parameter Parser */
const STATE_AND_CODE = z.object({
  state: z.uuidv4(),
  code: z.string()
});

/* Initialize Route */
const auth = new Hono();

/* Initialize In-Memory Store */
const store = new Map<UUID, MemoryStoreEntry>();

/* Retrieve OAuth Information */
const {
  DISCORD_OAUTH_CLIENT_ID,
  DISCORD_OAUTH_CLIENT_SECRET,
  ROBLOX_OAUTH_CLIENT_ID,
  ROBLOX_OAUTH_CLIENT_SECRET,
  API_BASE_URL,
  API_MEMORY_CLEANUP_INTERVAL,
  DISCORD_SERVER_INVITE_URL
} = env;

/* Initialize Authentication Clients */
const discord = new DiscordOAuth(
  DISCORD_OAUTH_CLIENT_ID,
  DISCORD_OAUTH_CLIENT_SECRET,
  `${API_BASE_URL}/auth/discord/callback`
);
const roblox = new RobloxOAuth(
  ROBLOX_OAUTH_CLIENT_ID,
  ROBLOX_OAUTH_CLIENT_SECRET,
  `${API_BASE_URL}/auth/roblox/callback`
);

/* Redirect root to Discord stage. */
auth.get("/", ctx => ctx.redirect("/auth/discord"));

/* Discord Verification Process */
auth.get("/discord", ctx => {
  /* Set cached state and set timestamp to identify at Roblox stage. */
  const state = randomUUID();
  store.set(state, { timestamp: Date.now() });

  /* Proceed to Discord endpoint. */
  return ctx.redirect(discord.getAuthorizationUrl(state, "identify"));
});

/* Handle callback stage from Discord. */
auth.get("/discord/callback", async ctx => {
  try {
    /* Fetch Required Parameters */
    const result = await validateParameters(ctx.req.query());
    if (typeof result === "string") {
      return ctx.text(result, 400);
    }

    /* Validate Token */
    const token = await discord.exchange(result.code);
    if (!token) {
      return ctx.text("Invalid token.", 400);
    }

    /* Update store to prepare for Roblox stage & redirect to Roblox stage. */
    store.set(result.state as UUID, { ...result.session, ...token });
    return ctx.redirect(roblox.getAuthorizationUrl(result.state, "profile openid"));
  } catch {
    return ctx.text("Invalid parameters.", 400);
  }
});

/* Handle callback stage from Roblox. */
auth.get("/roblox/callback", async ctx => {
  try {
    /* Fetch Required Parameters */
    const result = await validateParameters(ctx.req.query());
    if (typeof result === "string") {
      return ctx.text(result, 400);
    }

    /* Cleanup memory key since we no longer need it. */
    store.delete(result.state as UUID);

    /* Exchange Discord code for Roblox token. */
    const token = await roblox.exchange(result.code);
    if (!token) {
      return ctx.text("Unsuccessful exchange.", 400);
    }

    /* Fetch Discord Profile */
    const discordProfile = await (
      await ky.get<{ id: string; username: string }>("https://discord.com/api/users/@me", {
        headers: {
          Authorization: `Bearer ${result.session.access_token}`
        }
      })
    ).json();

    /* Fetch & Validate Roblox Profile */
    const robloxProfile = await getRobloxProfile(token.access_token);
    if (!robloxProfile) {
      return ctx.text("Failed to fetch Roblox profile.", 400);
    }

    /* Fetch Previous Profile */
    const oldProfile = (
      await db.select().from(member).where(eq(member.discordId, discordProfile.id)).limit(1)
    )[0];

    /* If matching profile exists, delete the matching one and use the new profile instead. */
    const matchingProfile = (
      await db.select().from(member).where(eq(member.robloxId, robloxProfile.sub)).limit(1)
    )[0];
    if (matchingProfile && matchingProfile.discordId !== discordProfile.id) {
      await db.delete(member).where(eq(member.robloxId, robloxProfile.sub));
    }

    /* Upsert Database Entry */
    const { rowCount } = await db
      .insert(member)
      .values({
        discordId: discordProfile.id,
        robloxId: robloxProfile.sub,
        refreshToken: token.refresh_token,
        accessToken: token.access_token
      })
      .onConflictDoUpdate({
        target: member.discordId,
        set: {
          robloxId: robloxProfile.sub,
          refreshToken: token.refresh_token,
          accessToken: token.access_token
        }
      });

    /* If no rows were touched, tell the user something went wrong. */
    if (rowCount === 0) {
      return ctx.text("Failed to update database.", 500);
    }

    /* Inform Redis that the user was authenticated. */
    redis.publish(
      "verify.success",
      JSON.stringify({
        id: discordProfile.id,
        method: oldProfile?.robloxId !== robloxProfile.sub ? "verified" : "updated",
        profileId: robloxProfile.sub
      } satisfies VerificationSuccess)
    );

    /* Send the user to the Discord server on success. */
    return ctx.redirect(DISCORD_SERVER_INVITE_URL);
  } catch {
    return ctx.text("Internal server error.", 500);
  }
});

/* Schedule cleanup for memory store. */
setInterval(
  () => {
    /* Get current time. */
    const now = Date.now();

    /* Iterate over store keys. */
    for (const key of Array.from(store.keys())) {
      /* Delete key if it is older than the configured time (in minutes). */
      const value = store.get(key);
      if (value?.timestamp && now - value.timestamp > API_MEMORY_CLEANUP_INTERVAL * 60 * 1000) {
        store.delete(key);
      }
    }
  },
  API_MEMORY_CLEANUP_INTERVAL * 60 * 1000
);

/* Validates the code, state, and token. Returns a 'string' if an error was present with the reason. */
async function validateParameters(
  query: Record<string, string>
): Promise<(z.infer<typeof STATE_AND_CODE> & { session: MemoryStoreEntry }) | string> {
  try {
    /* Fetch & Validate Parameters */
    const { state, code } = STATE_AND_CODE.parse(query);

    /* Validate Session */
    const session = store.get(state as UUID);
    if (!session) {
      return "Invalid or expired state.";
    }

    return {
      state,
      code,
      session
    };
  } catch {
    return "Invalid parameters.";
  }
}

/* Export Route */
export default auth;
