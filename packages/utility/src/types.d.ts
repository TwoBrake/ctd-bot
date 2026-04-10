// Resources
import type { APIComponentInContainer, APISectionAccessoryComponent } from "discord.js";

export interface DatastoreEntry<Key extends string, Value> {
  value: Record<Key, Value[]>;
}

export interface SkinDrop {
  Skin: string;
  Unit: string;
}

export type UnitDrop = Record<string, string>;

export type Nullable<T> = T | null;

export interface Universe {
  rootPlaceId: string;
  name: string;
  playing: string;
  visits: string;
  created: string;
  updated: string;
}

export interface OAuthResult {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
  scope: string;
}

export interface OAuthParameters extends Record<string, string> {
  client_id: string;
  response_type: string;
  redirect_uri: string;
  scope: string;
  state: string;
}

export interface RobloxProfile {
  sub: string;
  name: string;
  preferred_username: string;
  picture: string;
  created_at: string;
}

export interface VerificationSuccess {
  id: string;
  method: "verified" | "updated";
  profileId: string;
}

export interface MerchantEntry {
  Name: string;
  Cost: string;
  OriginalCost: string;
}

export interface BoosterEntry {
  Zone: string;
  Level: string;
}

export interface ContainerPayload {
  title: string | ContainerTitleWithAccessory;
  color?: ContainerColor;
  components: APIComponentInContainer[];
}

export interface ContainerTitleWithAccessory {
  content: string;
  accessory: APISectionAccessoryComponent;
}
