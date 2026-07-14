import { ClothingCategory, ClothingItemRow, ClothingStatus } from '@/types/database.types';

export class ClothingItem {
  readonly id: string;
  readonly userId: string;
  name: string;
  category: ClothingCategory;
  imageUrl: string;
  status: ClothingStatus;
  wornCount: number;
  readonly createdAt: Date;

  constructor(params: {
    id: string;
    userId: string;
    name: string;
    category: ClothingCategory;
    imageUrl: string;
    status?: ClothingStatus;
    wornCount?: number;
    createdAt?: string | Date;
  }) {
    this.id = params.id;
    this.userId = params.userId;
    this.name = params.name;
    this.category = params.category;
    this.imageUrl = params.imageUrl;
    this.status = params.status ?? 'limpia';
    this.wornCount = params.wornCount ?? 0;
    this.createdAt = new Date(params.createdAt ?? Date.now());
  }

  static fromRow(row: ClothingItemRow): ClothingItem {
    return new ClothingItem({
      id: row.id,
      userId: row.user_id,
      name: row.name,
      category: row.category,
      imageUrl: row.image_url,
      status: row.status,
      wornCount: row.worn_count,
      createdAt: row.created_at,
    });
  }

  toInsertRow(): Omit<ClothingItemRow, 'id' | 'created_at'> {
    return {
      user_id: this.userId,
      name: this.name,
      category: this.category,
      image_url: this.imageUrl,
      status: this.status,
      worn_count: this.wornCount,
    };
  }

  get isClean(): boolean {
    return this.status === 'limpia';
  }

  markDirty(): void {
    this.status = 'sucia';
    this.wornCount += 1;
  }

  markClean(): void {
    this.status = 'limpia';
  }

  toggleStatus(): void {
    this.status = this.status === 'limpia' ? 'sucia' : 'limpia';
  }
}
