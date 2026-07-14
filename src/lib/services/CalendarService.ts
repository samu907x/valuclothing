import { BaseService } from './BaseService';
import { CalendarEntry } from '@/lib/models/CalendarEntry';
import { CalendarEntryRow } from '@/types/database.types';

const TABLE = 'calendar_entries';

export class CalendarService extends BaseService {
  async listAll(): Promise<CalendarEntry[]> {
    const { data, error } = await this.supabase.from(TABLE).select('*');
    if (error) this.handleError('No se pudo cargar el calendario', error);
    return (data as CalendarEntryRow[]).map(CalendarEntry.fromRow);
  }

  async assign(entryDate: string, outfitId: string): Promise<CalendarEntry> {
    const userId = await this.currentUserId();
    const { data, error } = await this.supabase
      .from(TABLE)
      .upsert(
        { user_id: userId, entry_date: entryDate, outfit_id: outfitId },
        { onConflict: 'user_id,entry_date' }
      )
      .select()
      .single();
    if (error) this.handleError('No se pudo programar el outfit', error);
    return CalendarEntry.fromRow(data as CalendarEntryRow);
  }

  async unassign(entryDate: string): Promise<void> {
    const userId = await this.currentUserId();
    const { error } = await this.supabase
      .from(TABLE)
      .delete()
      .eq('user_id', userId)
      .eq('entry_date', entryDate);
    if (error) this.handleError('No se pudo quitar el outfit del día', error);
  }
}
