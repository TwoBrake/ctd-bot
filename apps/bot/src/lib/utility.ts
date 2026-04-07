// Resources
import { ComponentType, type APIComponentInContainer } from "discord.js";
import type { DatastoreEntry, SkinDrop, UnitDrop } from "@bot/utility";
import ky from "ky";
import { env } from "@bot/utility/env";

/* The watermark footer that is displayed across all container's across the application. */
export const watermark = () =>
  ({
    type: ComponentType.TextDisplay,
    content: `-# Super Cool Watermark | <t:${Math.floor(Date.now() / 1000)}:R>`
  }) satisfies APIComponentInContainer;

type Result<T> = DatastoreEntry<"Drops", T>;

export async function fetchBanner(): Promise<{
  skins: SkinDrop[];
  unitsCheap: UnitDrop[];
  unitsExpensive: UnitDrop[];
} | null> {
  const base = `https://apis.roblox.com/cloud/v2/universes/${env.ROBLOX_UNIVERSE_ID}/data-stores`;

  try {
    const skins = await (
      await ky.get<Result<SkinDrop>>(`${base}/Summons/entries/Skins`, {
        headers: { "x-api-key": env.ROBLOX_API_KEY }
      })
    ).json();
    const units1 = await (
      await ky.get<Result<UnitDrop>>(`${base}/Summons/entries/Units1`, {
        headers: { "x-api-key": env.ROBLOX_API_KEY }
      })
    ).json();
    const units2 = await (
      await ky.get<Result<UnitDrop>>(`${base}/Summons/entries/Units2`, {
        headers: { "x-api-key": env.ROBLOX_API_KEY }
      })
    ).json();

    return {
      skins: skins.value.Drops,
      unitsCheap: units1.value.Drops,
      unitsExpensive: units2.value.Drops
    };
  } catch {
    return null;
  }
}
