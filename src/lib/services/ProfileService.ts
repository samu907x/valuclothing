import { BaseService } from './BaseService';
import { StorageService } from './StorageService';
import { Profile } from '@/lib/models/Profile';
import { ProfileRow } from '@/types/database.types';

const BUCKET = 'profile-photos';
const TABLE = 'profiles';

export class ProfileService extends BaseService {
  private readonly storage = new StorageService();

  async get(): Promise<Profile> {
    const userId = await this.currentUserId();
    const { data, error } = await this.supabase.from(TABLE).select('*').eq('id', userId).maybeSingle();
    if (error) this.handleError('No se pudo cargar el perfil', error);
    if (!data) return new Profile({ id: userId, photoUrl: null });
    return Profile.fromRow(data as ProfileRow);
  }

  async updatePhoto(file: File): Promise<Profile> {
    const userId = await this.currentUserId();
    const photoUrl = await this.storage.uploadImage(BUCKET, userId, file);

    const { data, error } = await this.supabase
      .from(TABLE)
      .upsert({ id: userId, photo_url: photoUrl, updated_at: new Date().toISOString() })
      .select()
      .single();
    if (error) this.handleError('No se pudo actualizar la foto de perfil', error);
    return Profile.fromRow(data as ProfileRow);
  }
}
