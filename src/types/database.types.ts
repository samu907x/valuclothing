export type ClothingCategory =
  | 'Tops'
  | 'Pantalones'
  | 'Vestidos'
  | 'Faldas'
  | 'Abrigos'
  | 'Zapatos'
  | 'Accesorios';

export type ClothingStatus = 'limpia' | 'sucia';

export interface ProfileRow {
  id: string;
  photo_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface ClothingItemRow {
  id: string;
  user_id: string;
  name: string;
  category: ClothingCategory;
  image_url: string;
  status: ClothingStatus;
  worn_count: number;
  created_at: string;
}

export interface OutfitRow {
  id: string;
  user_id: string;
  name: string;
  created_at: string;
}

export interface OutfitLayerRow {
  id: string;
  outfit_id: string;
  item_id: string;
  x: number;
  y: number;
  scale: number;
  rot: number;
  z: number;
}

export interface CalendarEntryRow {
  id: string;
  user_id: string;
  entry_date: string; // YYYY-MM-DD
  outfit_id: string;
}
