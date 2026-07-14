import { createClient, SupabaseClient } from '@supabase/supabase-js';

/**
 * Wrapper singleton alrededor del cliente de Supabase.
 * Se accede siempre vía SupabaseConnection.getInstance().client
 * para no crear más de una conexión en el navegador.
 */
export class SupabaseConnection {
  private static instance: SupabaseConnection;
  public readonly client: SupabaseClient;

  private constructor() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!url || !anonKey) {
      throw new Error(
        'Faltan NEXT_PUBLIC_SUPABASE_URL o NEXT_PUBLIC_SUPABASE_ANON_KEY. Revisá tu .env.local'
      );
    }

    this.client = createClient(url, anonKey, {
      auth: { persistSession: true, autoRefreshToken: true },
    });
  }

  public static getInstance(): SupabaseConnection {
    if (!SupabaseConnection.instance) {
      SupabaseConnection.instance = new SupabaseConnection();
    }
    return SupabaseConnection.instance;
  }
}

export function getSupabase(): SupabaseClient {
  return SupabaseConnection.getInstance().client;
}
