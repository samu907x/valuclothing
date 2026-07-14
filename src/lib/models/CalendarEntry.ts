import { CalendarEntryRow } from '@/types/database.types';

export class CalendarEntry {
  readonly id: string;
  readonly userId: string;
  entryDate: string; // YYYY-MM-DD
  outfitId: string;

  constructor(params: { id: string; userId: string; entryDate: string; outfitId: string }) {
    this.id = params.id;
    this.userId = params.userId;
    this.entryDate = params.entryDate;
    this.outfitId = params.outfitId;
  }

  static fromRow(row: CalendarEntryRow): CalendarEntry {
    return new CalendarEntry({
      id: row.id,
      userId: row.user_id,
      entryDate: row.entry_date,
      outfitId: row.outfit_id,
    });
  }
}
