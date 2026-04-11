// Resources
import {
  ComponentType,
  ContainerBuilder,
  User,
  type APIComponentInContainer,
  type GuildMember,
  type TopLevelComponent
} from "discord.js";
import {
  env,
  type DatastoreEntry,
  type SkinDrop,
  type UnitDrop,
  type Nullable,
  placeholder,
  roblox,
  type MerchantEntry,
  type BoosterEntry,
  type ContainerPayload
} from "@bot/utility";
import ky from "ky";
import { db, eq, member } from "@bot/database";

/* The watermark footer that is displayed across all container's across the application. */
export const watermark = () =>
  ({
    type: ComponentType.TextDisplay,
    content: `-# Super Cool Watermark | <t:${Math.floor(Date.now() / 1000)}:R>`
  }) satisfies APIComponentInContainer;

type Result<T, K extends string = "Drops"> = DatastoreEntry<K, T>;

/* Loads the current banner information from the game's database. */
export async function fetchBanner(): Promise<
  Nullable<{
    skins: SkinDrop[];
    unitsCheap: UnitDrop[];
    unitsExpensive: UnitDrop[];
    merchant: MerchantEntry[];
    booster: BoosterEntry;
  }>
> {
  try {
    const skins = await call<SkinDrop>("Summons/entries/Skins");
    const units1 = await call<UnitDrop>("Summons/entries/Units1");
    const units2 = await call<UnitDrop>("Summons/entries/Units2");
    const merchant = await call<MerchantEntry, "Slots">("Merchant/entries/Main");
    const booster = await call<BoosterEntry, "Level" | "Zone">("Boosted/entries/Story");

    return {
      skins: skins.value.Drops,
      unitsCheap: units1.value.Drops,
      unitsExpensive: units2.value.Drops,
      merchant: merchant.value.Slots,
      booster: {
        Zone: String(booster.value.Zone),
        Level: String(booster.value.Level)
      }
    };
  } catch {
    return null;
  }

  /* Helper function for fetching datastore entries from the game. */
  async function call<T, K extends string = "Drops">(path: string): Promise<Result<T, K>> {
    return await (
      await ky.get<Result<T>>(
        `https://apis.roblox.com/cloud/v2/universes/${env.ROBLOX_UNIVERSE_ID}/data-stores/${path}`,
        { headers: { "x-api-key": env.ROBLOX_API_KEY } }
      )
    ).json();
  }
}

/* Updates the given member profile with the latest database information. */
export async function updateProfile(target: GuildMember): Promise<boolean> {
  /* Fetch & Validate Profile's Existence */
  const profile = (
    await db.select().from(member).where(eq(member.discordId, target.id)).limit(1)
  )[0];
  if (!profile) return setUnverified();

  /* Fetch Roblox Information */
  const robloxProfile = await roblox.users.get(String(profile.robloxId));
  if (!robloxProfile) return setUnverified();

  /* Assign Verified Role */
  target.roles.add(env.MEMBER_VERIFIED_ROLE);

  /* Set Nickname */
  target.setNickname(
    placeholder(env.MEMBER_VERIFIED_USERNAME, {
      roblox_username: robloxProfile.name,
      discord_username: target.user.username
    })
  );

  return true;

  /* Marks the current user as unverified and returns 'false'. */
  function setUnverified() {
    target.roles.remove(env.MEMBER_VERIFIED_ROLE);
    target.setNickname(null);

    return false;
  }
}

export async function isVerified(target: User): Promise<boolean> {
  return (await db.select().from(member).where(eq(member.discordId, target.id)).limit(1))[0]
    ? true
    : false;
}

export function createContainer({ title, color, components }: ContainerPayload): ContainerBuilder {
  const header: ContainerPayload["components"][number] =
    typeof title === "string"
      ? {
          type: ComponentType.TextDisplay,
          content: `## ${title}`
        }
      : {
          type: ComponentType.Section,
          components: [
            {
              type: ComponentType.TextDisplay,
              content: `## ${title.content}`
            }
          ],
          accessory: title.accessory
        };

  return new ContainerBuilder({
    accent_color: color,
    components: [
      header,
      {
        type: ComponentType.Separator
      },
      ...components,
      watermark()
    ]
  });
}

/* Filters out any buttons that include any of the includes custom ID's provided in the query. */
export function filterOutButtons(data: TopLevelComponent[], query: string[]): TopLevelComponent[] {
  const filter = (components: TopLevelComponent[]) =>
    components.flatMap(component => {
      if (component.type === ComponentType.ActionRow) {
        const filtered = component.components.filter(child => {
          if (child.type !== ComponentType.Button) return true;
          return !query.some(prefix => (child.customId ?? "").startsWith(prefix));
        });

        if (filtered.length === 0) return [];

        return [
          {
            type: ComponentType.ActionRow,
            components: filtered
          } as TopLevelComponent
        ];
      }

      return [component];
    });

  return filter(data);
}
