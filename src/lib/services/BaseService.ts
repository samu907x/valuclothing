import { SupabaseClient } from '@supabase/supabase-js';
import { getSupabase } from '@/lib/supabase/client';

/**
 * Clase base para todos los servicios de datos.
 * Centraliza el acceso al cliente de Supabase y el manejo de errores,
 * para que cada servicio hijo solo se preocupe por su propia tabla.
 */
export abstract class BaseService {
  protected readonly supabase: SupabaseClient;

  constructor() {
    this.supabase = getSupabase();
  }

  protected async currentUserId(): Promise<string> {
    const { data, error } = await this.supabase.auth.getUser();
    if (error || !data.user) {
      throw new Error('No hay una sesión activa. Iniciá sesión de nuevo.');
    }
    return data.user.id;
  }

  protected handleError(context: string, error: unknown): never {
    console.error(`[${this.constructor.name}] ${context}:`, error);
    const message = error instanceof Error ? error.message : 'Error desconocido';
    throw new Error(`${context}: ${message}`);
  }
}
