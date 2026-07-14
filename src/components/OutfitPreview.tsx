'use client';

import { Outfit } from '@/lib/models/Outfit';
import { ClothingItem } from '@/lib/models/ClothingItem';

export function OutfitPreview({
  outfit,
  profilePhotoUrl,
  items,
  className = '',
}: {
  outfit: Outfit;
  profilePhotoUrl: string | null;
  items: ClothingItem[];
  className?: string;
}) {
  const byId = new Map(items.map((i) => [i.id, i]));
  return (
    <div className={`relative w-full aspect-[3/4] bg-white rounded-xl overflow-hidden ${className}`}>
      {profilePhotoUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={profilePhotoUrl} alt="" className="absolute inset-0 w-full h-full object-contain" />
      )}
      {outfit.layers
        .slice()
        .sort((a, b) => a.z - b.z)
        .map((l) => {
          const item = byId.get(l.itemId);
          if (!item) return null;
          return (
            <div
              key={l.id}
              className="absolute"
              style={{
                left: `${l.x}%`,
                top: `${l.y}%`,
                width: `${42 * l.scale}%`,
                zIndex: l.z,
                transform: `translate(-50%,-50%) rotate(${l.rot}deg)`,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.imageUrl} alt={item.name} className="w-full block" />
            </div>
          );
        })}
    </div>
  );
}
