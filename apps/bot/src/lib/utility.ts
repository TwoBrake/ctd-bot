// Resources
import { ComponentType, type APIComponentInContainer } from "discord.js";
import type { DatastoreEntry, SkinDrop, UnitDrop, Nullable } from "@bot/utility";
import ky from "ky";
import { env } from "@bot/utility/env";

/* The watermark footer that is displayed across all container's across the application. */
export const watermark = () =>
  ({
    type: ComponentType.TextDisplay,
    content: `-# Super Cool Watermark | <t:${Math.floor(Date.now() / 1000)}:R>`
  }) satisfies APIComponentInContainer;

type Result<T> = DatastoreEntry<"Drops", T>;

/* Loads the current banner information from the game's database. */
export async function fetchBanner(): Promise<
  Nullable<{
    skins: SkinDrop[];
    unitsCheap: UnitDrop[];
    unitsExpensive: UnitDrop[];
  }>
> {
  try {
    const skins = await call<SkinDrop>("Summons/entries/Skins");
    const units1 = await call<UnitDrop>("Summons/entries/Units1");
    const units2 = await call<UnitDrop>("Summons/entries/Units2");

    return {
      skins: skins.value.Drops,
      unitsCheap: units1.value.Drops,
      unitsExpensive: units2.value.Drops
    };
  } catch {
    return null;
  }

  /* Helper function for fetching datastore entries from the game. */
  async function call<T>(path: string): Promise<Result<T>> {
    return await (
      await ky.get<Result<T>>(
        `https://apis.roblox.com/cloud/v2/universes/${env.ROBLOX_UNIVERSE_ID}/data-stores/${path}`,
        { headers: { "x-api-key": env.ROBLOX_API_KEY } }
      )
    ).json();
  }
}

/* Updates the given member profile with the latest database information. */
// export async function updateProfile(target: GuildMember): Promise<boolean> {
//   return true;
// }
