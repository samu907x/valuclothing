import { BaseService } from './BaseService';
import { StorageService } from './StorageService';
import { ClothingItem } from '@/lib/models/ClothingItem';
import { ClothingCategory, ClothingItemRow } from '@/types/database.types';

const BUCKET = 'clothing-images';
const TABLE = 'clothing_items';

export class ClothingService extends BaseService {
  private readonly storage = new StorageService();

  async list(): Promise<ClothingItem[]> {
    const { data, error } = await this.supabase
      .from(TABLE)
      .select('*')
      .order('created_at', { ascending: false });
    if (error) this.handleError('No se pudieron cargar las prendas', error);
    return (data as ClothingItemRow[]).map(ClothingItem.fromRow);
  }

  async add(file: File, name: string, category: ClothingCategory): Promise<ClothingItem> {
    const userId = await this.currentUserId();
    const imageUrl = await this.storage.uploadImage(BUCKET, userId, file);

    const item = new ClothingItem({ id: crypto.randomUUID(), userId, name, category, imageUrl });
    const { data, error } = await this.supabase
      .from(TABLE)
      .insert(item.toInsertRow())
      .select()
      .single();
    if (error) this.handleError('No se pudo guardar la prenda', error);
    return ClothingItem.fromRow(data as ClothingItemRow);
  }

  async toggleStatus(item: ClothingItem): Promise<ClothingItem> {
    item.toggleStatus();
    const { error } = await this.supabase
      .from(TABLE)
      .update({ status: item.status })
      .eq('id', item.id);
    if (error) this.handleError('No se pudo actualizar el estado', error);
    return item;
  }

  async markManyDirty(itemIds: string[]): Promise<void> {
    if (itemIds.length === 0) return;
    const { data, error } = await this.supabase.from(TABLE).select('*').in('id', itemIds);
    if (error) this.handleError('No se pudieron actualizar las prendas', error);
    const items = (data as ClothingItemRow[]).map(ClothingItem.fromRow);
    for (const it of items) {
      it.markDirty();
      await this.supabase
        .from(TABLE)
        .update({ status: it.status, worn_count: it.wornCount })
        .eq('id', it.id);
    }
  }

  async remove(item: ClothingItem): Promise<void> {
    const { error } = await this.supabase.from(TABLE).delete().eq('id', item.id);
    if (error) this.handleError('No se pudo eliminar la prenda', error);
    await this.storage.deleteImage(BUCKET, item.imageUrl);
  }
}
