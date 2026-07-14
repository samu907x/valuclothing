import { OutfitRow } from '@/types/database.types';
import { OutfitLayer } from './OutfitLayer';

export class Outfit {
  readonly id: string;
  readonly userId: string;
  name: string;
  layers: OutfitLayer[];
  readonly createdAt: Date;

  constructor(params: {
    id: string;
    userId: string;
    name: string;
    layers?: OutfitLayer[];
    createdAt?: string | Date;
  }) {
    this.id = params.id;
    this.userId = params.userId;
    this.name = params.name;
    this.layers = params.layers ?? [];
    this.createdAt = new Date(params.createdAt ?? Date.now());
  }

  static fromRow(row: OutfitRow, layers: OutfitLayer[] = []): Outfit {
    return new Outfit({
      id: row.id,
      userId: row.user_id,
      name: row.name,
      layers,
      createdAt: row.created_at,
    });
  }

  addLayer(layer: OutfitLayer): void {
    this.layers.push(layer);
  }

  removeLayer(layerId: string): void {
    this.layers = this.layers.filter((l) => l.id !== layerId);
  }

  get nextZIndex(): number {
    return this.layers.reduce((max, l) => Math.max(max, l.z), 0) + 1;
  }

  get itemIds(): string[] {
    return this.layers.map((l) => l.itemId);
  }

  get isEmpty(): boolean {
    return this.layers.length === 0;
  }
}
