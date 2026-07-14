import { BaseService } from './BaseService';

/**
 * Encapsula la subida/borrado de imágenes en Supabase Storage.
 * Comprime la imagen en el navegador antes de subirla para no gastar espacio.
 */
export class StorageService extends BaseService {
  async uploadImage(bucket: string, userId: string, file: File): Promise<string> {
    const compressed = await StorageService.compressImage(file, 700, 0.75);
    const path = `${userId}/${crypto.randomUUID()}.jpg`;

    const { error } = await this.supabase.storage.from(bucket).upload(path, compressed, {
      contentType: 'image/jpeg',
      upsert: false,
    });
    if (error) this.handleError('No se pudo subir la imagen', error);

    const { data } = this.supabase.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
  }

  async deleteImage(bucket: string, publicUrl: string): Promise<void> {
    try {
      const marker = `/object/public/${bucket}/`;
      const idx = publicUrl.indexOf(marker);
      if (idx === -1) return;
      const path = publicUrl.slice(idx + marker.length);
      await this.supabase.storage.from(bucket).remove([path]);
    } catch (e) {
      // Si falla el borrado del archivo, no bloqueamos el resto de la operación.
      console.warn('No se pudo borrar la imagen anterior', e);
    }
  }

  /** Redimensiona y comprime una imagen en el navegador antes de subirla. */
  private static compressImage(file: File, maxDim: number, quality: number): Promise<Blob> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          let w = img.width;
          let h = img.height;
          if (w > h && w > maxDim) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else if (h >= w && h > maxDim) {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          if (!ctx) return reject(new Error('No se pudo procesar la imagen'));
          ctx.drawImage(img, 0, 0, w, h);
          canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Fallo al comprimir'))), 'image/jpeg', quality);
        };
        img.onerror = reject;
        img.src = reader.result as string;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }
}
