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
