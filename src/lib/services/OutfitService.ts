import { BaseService } from './BaseService';
import { Outfit } from '@/lib/models/Outfit';
import { OutfitLayer } from '@/lib/models/OutfitLayer';
import { OutfitLayerRow, OutfitRow } from '@/types/database.types';

const OUTFITS_TABLE = 'outfits';
const LAYERS_TABLE = 'outfit_layers';

export class OutfitService extends BaseService {
  async list(): Promise<Outfit[]> {
    const { data: outfitRows, error } = await this.supabase
      .from(OUTFITS_TABLE)
      .select('*')
      .order('created_at', { ascending: false });
    if (error) this.handleError('No se pudieron cargar los outfits', error);

    const outfits = outfitRows as OutfitRow[];
    if (outfits.length === 0) return [];

    const { data: layerRows, error: layerErr } = await this.supabase
      .from(LAYERS_TABLE)
      .select('*')
      .in(
        'outfit_id',
        outfits.map((o) => o.id)
      );
    if (layerErr) this.handleError('No se pudieron cargar las capas de los outfits', layerErr);

    const layersByOutfit = new Map<string, OutfitLayer[]>();
    (layerRows as OutfitLayerRow[]).forEach((row) => {
      const layer = OutfitLayer.fromRow(row);
      const list = layersByOutfit.get(row.outfit_id) ?? [];
      list.push(layer);
      layersByOutfit.set(row.outfit_id, list);
    });

    return outfits.map((row) => Outfit.fromRow(row, layersByOutfit.get(row.id) ?? []));
  }

  async save(outfit: Outfit): Promise<Outfit> {
    const userId = await this.currentUserId();

    const { data: outfitRow, error } = await this.supabase
      .from(OUTFITS_TABLE)
      .insert({ user_id: userId, name: outfit.name })
      .select()
      .single();
    if (error) this.handleError('No se pudo guardar el outfit', error);

    const savedOutfit = Outfit.fromRow(outfitRow as OutfitRow);

    if (outfit.layers.length > 0) {
      const layerRows = outfit.layers.map((l) => ({
        outfit_id: savedOutfit.id,
        item_id: l.itemId,
        x: l.x,
        y: l.y,
        scale: l.scale,
        rot: l.rot,
        z: l.z,
      }));
      const { data: insertedLayers, error: layerErr } = await this.supabase
        .from(LAYERS_TABLE)
        .insert(layerRows)
        .select();
      if (layerErr) this.handleError('No se pudieron guardar las prendas del outfit', layerErr);
      savedOutfit.layers = (insertedLayers as OutfitLayerRow[]).map(OutfitLayer.fromRow);
    }

    return savedOutfit;
  }

  async remove(outfitId: string): Promise<void> {
    const { error } = await this.supabase.from(OUTFITS_TABLE).delete().eq('id', outfitId);
    if (error) this.handleError('No se pudo eliminar el outfit', error);
  }
}
