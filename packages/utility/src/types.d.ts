export interface DatastoreEntry<Key extends string, Value> {
  value: Record<Key, Value[]>;
}

export interface SkinDrop {
  Skin: string;
  Unit: string;
}

export type UnitDrop = Record<string, string>;
