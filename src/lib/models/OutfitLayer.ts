import { OutfitLayerRow } from '@/types/database.types';

/**
 * Representa la posición/tamaño/rotación de una prenda
 * sobre el lienzo de la modelo, dentro de un outfit.
 */
export class OutfitLayer {
  id: string;
  itemId: string;
  x: number; // % horizontal (0-100), centro de la prenda
  y: number; // % vertical (0-100)
  scale: number; // 1 = tamaño base
  rot: number; // grados, -45 a 45
  z: number; // orden de apilado

  constructor(params: {
    id: string;
    itemId: string;
    x?: number;
    y?: number;
    scale?: number;
    rot?: number;
    z?: number;
  }) {
    this.id = params.id;
    this.itemId = params.itemId;
    this.x = params.x ?? 50;
    this.y = params.y ?? 50;
    this.scale = params.scale ?? 1;
    this.rot = params.rot ?? 0;
    this.z = params.z ?? 1;
  }

  static fromRow(row: OutfitLayerRow): OutfitLayer {
    return new OutfitLayer({
      id: row.id,
      itemId: row.item_id,
      x: row.x,
      y: row.y,
      scale: row.scale,
      rot: row.rot,
      z: row.z,
    });
  }

  moveTo(x: number, y: number): void {
    this.x = Math.max(0, Math.min(100, x));
    this.y = Math.max(0, Math.min(100, y));
  }

  resize(scale: number): void {
    this.scale = Math.max(0.2, Math.min(2.2, scale));
  }

  rotate(deg: number): void {
    this.rot = Math.max(-45, Math.min(45, deg));
  }

  bringToFront(nextZ: number): void {
    this.z = nextZ;
  }
}
