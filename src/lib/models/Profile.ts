import { ProfileRow } from '@/types/database.types';

export class Profile {
  readonly id: string;
  photoUrl: string | null;

  constructor(params: { id: string; photoUrl?: string | null }) {
    this.id = params.id;
    this.photoUrl = params.photoUrl ?? null;
  }

  static fromRow(row: ProfileRow): Profile {
    return new Profile({ id: row.id, photoUrl: row.photo_url });
  }

  get hasPhoto(): boolean {
    return !!this.photoUrl;
  }
}
